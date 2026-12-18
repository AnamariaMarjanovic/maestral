import { AfterContentInit, Directive, ElementRef, OnInit, computed, inject, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import {
  MsField,
  injectMsNgControlState,
  msValidationRequired,
  msVisibleErrors,
} from 'maestral/field';

let nextId = 0;

/**
 * Styles a native `<input>`, `<textarea>` or `<select>`.
 *
 * Inside `<ms-field>` it takes its id, `aria-describedby`, `aria-invalid` and
 * `aria-required` from the field. When the element is also bound to a form
 * control, it reports that control's validation state to `<ms-field>`, which
 * then shows the matching error message. Signal Forms (`[formField]`),
 * Reactive Forms (`formControlName`, `[formControl]`) and template-driven
 * forms (`ngModel`) all work.
 */
@Directive({
  selector: 'input[msInput], textarea[msInput], select[msInput]',
  host: {
    class: 'ms-input',
    '[id]': 'effectiveId()',
    '[attr.aria-describedby]': 'field?.describedBy() ?? null',
    '[attr.aria-invalid]': 'field?.invalid() ? "true" : null',
    '[attr.aria-required]': 'field?.isRequired() ? "true" : null',
  },
})
export class MsInput implements OnInit, AfterContentInit {
  /** Optional custom id. When omitted, an id is generated. */
  readonly id = input<string>();

  protected readonly field = inject(MsField, { optional: true });
  private readonly formField = inject(FormField, { self: true, optional: true });
  private readonly ngControlState = injectMsNgControlState();
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  private readonly generatedId = this.field?.fallbackControlId ?? `ms-input-${nextId++}`;
  readonly effectiveId = computed(() => this.id() ?? this.generatedId);

  // Connect in ngOnInit, not the constructor: by then Angular has set the
  // [formField] input on this element, so the field can read its state.
  ngOnInit(): void {
    const state = () => (this.formField ? this.formField.state() : this.ngControlState.state());
    this.field?.registerControl({
      id: this.effectiveId,
      errors: msVisibleErrors(state),
      required: msValidationRequired(state),
      element: this.element,
    });
  }

  ngAfterContentInit(): void {
    // Signal Forms also provide NgControl for compatibility; read it only
    // when the element is bound some other way.
    if (!this.formField) {
      this.ngControlState.connect();
    }
  }
}
