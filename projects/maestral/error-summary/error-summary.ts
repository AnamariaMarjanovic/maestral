import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import type { FieldTree } from '@angular/forms/signals';
import {
  MS_ERROR_MESSAGES,
  MsErrorMessages,
  msControlElement,
  msErrorMessageFor,
  msErrorsFromValidationErrors,
} from 'maestral/field';

interface MsErrorSummaryItem {
  readonly key: number;
  readonly message: string;
  readonly targetId: string | null;
  /** The element the field is bound to, if any. */
  readonly element: HTMLElement | null;
}

type MsSummaryEntry = Omit<MsErrorSummaryItem, 'key'>;

function entry(element: HTMLElement | null, message: string): MsSummaryEntry {
  return { message, targetId: element?.id || null, element };
}

/** Signal Forms: one entry per invalid field, with that field's first error. */
function signalFormEntries(form: FieldTree<unknown>, messages: MsErrorMessages): MsSummaryEntry[] {
  const seen = new Set<unknown>();
  const entries: MsSummaryEntry[] = [];
  for (const error of form().errorSummary()) {
    if (seen.has(error.fieldTree)) {
      continue;
    }
    seen.add(error.fieldTree);
    const element = error.fieldTree().formFieldBindings()[0]?.element ?? null;
    entries.push(entry(element, msErrorMessageFor(element, error, messages)));
  }
  return entries;
}

/**
 * Reactive Forms: walks the control tree in order. A group's own error (from
 * a cross-field validator) comes before its controls and has no link.
 */
function reactiveEntries(control: AbstractControl, messages: MsErrorMessages): MsSummaryEntry[] {
  const entries: MsSummaryEntry[] = [];
  const [first] = msErrorsFromValidationErrors(control.errors);
  if (first) {
    const element = msControlElement(control);
    entries.push(entry(element, msErrorMessageFor(element, first, messages)));
  }
  if (control instanceof FormGroup || control instanceof FormArray) {
    for (const child of Object.values(control.controls) as AbstractControl[]) {
      entries.push(...reactiveEntries(child, messages));
    }
  }
  return entries;
}

let nextId = 0;

/**
 * Lists every invalid field after the user tries to submit a form, and
 * moves focus to the list so screen reader users hear about the problem
 * straight away. Each item links to its field.
 *
 * Place it at the top of the `<form>` it summarises. It takes a Signal Forms
 * field tree or a Reactive Forms `FormGroup`:
 *
 * ```html
 * <form novalidate (submit)="onSubmit($event)">
 *   <ms-error-summary [form]="contactForm" />
 *   ...
 * </form>
 * ```
 *
 * With Reactive Forms, a submit attempt marks every control as touched, as
 * Signal Forms' `submit()` does, so each field shows its error as well.
 */
@Component({
  selector: 'ms-error-summary',
  template: `
    @if (visible()) {
      <section
        #summary
        class="ms-error-summary"
        tabindex="-1"
        [attr.aria-labelledby]="titleId"
      >
        <h2 class="ms-error-summary__title" [id]="titleId">{{ title() }}</h2>
        <ul class="ms-error-summary__list">
          @for (item of items(); track item.key) {
            <li>
              @if (item.targetId) {
                <a
                  class="ms-error-summary__link"
                  [href]="'#' + item.targetId"
                  (click)="focusField($event, item)"
                  >{{ item.message }}</a
                >
              } @else {
                {{ item.message }}
              }
            </li>
          }
        </ul>
      </section>
    }
  `,
})
export class MsErrorSummary {
  /** The form to summarise: a Signal Forms field tree or a Reactive Forms control. */
  readonly form = input.required<FieldTree<unknown> | AbstractControl>();
  readonly title = input('There is a problem');

  private readonly messages = inject(MS_ERROR_MESSAGES);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly titleId = `ms-error-summary-${nextId++}-title`;
  private readonly summary = viewChild<ElementRef<HTMLElement>>('summary');

  /** Becomes true on the first submit attempt. */
  private readonly attempted = signal(false);

  /**
   * Reactive Forms state is not reactive, so every event of the control tree
   * (value, status, touched, reset) bumps this counter to re-read it.
   */
  private readonly version = signal(0);

  /** One item per invalid field, in form order, with that field's first error. */
  protected readonly items = computed<MsErrorSummaryItem[]>(() => {
    const form = this.form();
    const entries =
      form instanceof AbstractControl
        ? (this.version(), reactiveEntries(form, this.messages))
        : signalFormEntries(form, this.messages);
    return entries.map((item, key) => ({ ...item, key }));
  });

  private readonly touched = computed(() => {
    const form = this.form();
    return form instanceof AbstractControl ? (this.version(), form.touched) : form().touched();
  });

  /**
   * Shown after a submit attempt, while the form is still touched. Resetting
   * the form clears touched, which hides the summary until the next attempt.
   */
  protected readonly visible = computed(
    () => this.attempted() && this.touched() && this.items().length > 0,
  );

  constructor() {
    effect((onCleanup) => {
      const form = this.form();
      if (form instanceof AbstractControl) {
        const subscription = form.events.subscribe(() => this.version.update((value) => value + 1));
        onCleanup(() => subscription.unsubscribe());
      }
    });

    afterNextRender(() => {
      const formElement = this.host.nativeElement.closest('form');
      if (!formElement) {
        return;
      }
      const onSubmit = () => this.onSubmitAttempt();
      formElement.addEventListener('submit', onSubmit);
      this.destroyRef.onDestroy(() => formElement.removeEventListener('submit', onSubmit));
    });
  }

  private onSubmitAttempt(): void {
    const form = this.form();
    if (form instanceof AbstractControl) {
      form.markAllAsTouched();
    }
    this.attempted.set(true);
    // Wait until the summary is rendered, then move focus to it.
    afterNextRender(() => this.summary()?.nativeElement.focus(), { injector: this.injector });
  }

  protected focusField(event: Event, item: MsErrorSummaryItem): void {
    const element = item.element;
    if (!element) {
      return;
    }
    event.preventDefault();
    // Scroll to the whole field so the label and hint are visible too.
    (element.closest('.ms-field, .ms-fieldset') ?? element).scrollIntoView({ block: 'start' });
    element.focus({ preventScroll: true });
  }
}
