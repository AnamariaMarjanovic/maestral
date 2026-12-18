import { DestroyRef, ElementRef, Signal, computed, inject, signal } from '@angular/core';
import { AbstractControl, NgControl, ValidationErrors, Validators } from '@angular/forms';
import { MsFormFieldStateLike } from './control-state';
import { MsValidationError } from './error-messages';

/**
 * Turns Angular's `ValidationErrors` object into Maestral's error list.
 * Built-in error keys are renamed to the Signal Forms kinds, so one set of
 * messages (`provideMsErrorMessages`) serves both form systems.
 *
 * A custom validator can carry its own message, either as the error value
 * (`{ postcode: 'Enter a postcode, like 51000' }`) or as a `message`
 * property of it.
 */
export function msErrorsFromValidationErrors(
  errors: ValidationErrors | null,
): readonly MsValidationError[] {
  if (!errors) {
    return [];
  }
  return Object.entries(errors).map(([key, value]): MsValidationError => {
    const detail = (value ?? {}) as Record<string, unknown>;
    switch (key) {
      case 'minlength':
        return { kind: 'minLength', minLength: detail['requiredLength'] } as MsValidationError;
      case 'maxlength':
        return { kind: 'maxLength', maxLength: detail['requiredLength'] } as MsValidationError;
      case 'min':
        return { kind: 'min', min: detail['min'] } as MsValidationError;
      case 'max':
        return { kind: 'max', max: detail['max'] } as MsValidationError;
    }
    if (typeof value === 'string') {
      return { kind: key, message: value };
    }
    const message = detail['message'];
    return typeof message === 'string' ? { kind: key, message } : { kind: key };
  });
}

const controlElements = new WeakMap<AbstractControl, HTMLElement>();

/**
 * The first element on the page bound to a control through a Maestral
 * directive. The error summary uses it to link to the field.
 */
export function msControlElement(control: AbstractControl): HTMLElement | null {
  return controlElements.get(control) ?? null;
}

/**
 * Validation state of a reactive (`formControlName`, `[formControl]`) or
 * template-driven (`ngModel`) control on the host element, as signals.
 *
 * Call it in a directive's injection context. Call `connect()` from
 * `ngAfterContentInit`: by then `formControlName` has found its control,
 * whatever order Angular created the directives in.
 */
export function injectMsNgControlState(): {
  readonly state: Signal<MsFormFieldStateLike | undefined>;
  connect(): void;
} {
  const ngControl = inject(NgControl, { self: true, optional: true });
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const destroyRef = inject(DestroyRef);

  // AbstractControl's public state is not reactive, so every control event
  // (value, status, touched, reset) bumps this counter to re-read it.
  const version = signal(0);
  const control = signal<AbstractControl | null>(null);

  const state = computed<MsFormFieldStateLike | undefined>(() => {
    const current = control();
    if (!current) {
      return undefined;
    }
    return {
      touched: () => (version(), current.touched),
      errors: () => (version(), msErrorsFromValidationErrors(current.errors)),
      required: () =>
        (version(),
        current.hasValidator(Validators.required) ||
          current.hasValidator(Validators.requiredTrue) ||
          // Template-driven forms add `required` through an attribute.
          element.hasAttribute('required')),
    };
  });

  function connect(): void {
    const current = ngControl?.control;
    if (!current || control()) {
      return;
    }
    control.set(current);
    if (!controlElements.has(current)) {
      controlElements.set(current, element);
    }
    const subscription = current.events.subscribe(() => version.update((value) => value + 1));
    destroyRef.onDestroy(() => {
      subscription.unsubscribe();
      if (controlElements.get(current) === element) {
        controlElements.delete(current);
      }
    });
  }

  return { state, connect };
}
