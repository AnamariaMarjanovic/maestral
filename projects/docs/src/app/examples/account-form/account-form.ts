import { Component, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MsButton } from 'maestral/button';
import { MsCheckbox, MsChoice, MsRadio } from 'maestral/choice';
import { MsErrorSummary } from 'maestral/error-summary';
import { MsField, MsFieldMessages, MsFieldset, msErrorDetail } from 'maestral/field';
import { MsInput } from 'maestral/input';

/** A cross-field validator: its error belongs to the group, not one control. */
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const { password, confirm } = group.value as { password: string; confirm: string };
  return password && confirm && password !== confirm
    ? { passwordsMatch: 'Enter the same password in both fields' }
    : null;
}

/** The Reactive Forms example: the same components, bound with formControlName. */
@Component({
  selector: 'docs-account-form',
  imports: [
    ReactiveFormsModule,
    MsButton,
    MsCheckbox,
    MsChoice,
    MsErrorSummary,
    MsField,
    MsFieldset,
    MsInput,
    MsRadio,
  ],
  template: `
    <form class="docs-stack" novalidate [formGroup]="account" (ngSubmit)="onSubmit()">
      <ms-error-summary [form]="account" />

      <ms-field label="Email" [messages]="{ required: 'Enter your email address' }">
        <input msInput type="email" formControlName="email" autocomplete="email" />
      </ms-field>

      <ms-field label="Password" hint="At least 8 characters." [messages]="passwordMessages">
        <input msInput type="password" formControlName="password" autocomplete="new-password" />
      </ms-field>

      <ms-field label="Repeat password" [messages]="{ required: 'Enter your password again' }">
        <input msInput type="password" formControlName="confirm" autocomplete="new-password" />
      </ms-field>

      <ms-fieldset legend="Plan" [messages]="{ required: 'Choose a plan' }">
        <label msChoice><input type="radio" msRadio formControlName="plan" value="free" /> Free</label>
        <label msChoice><input type="radio" msRadio formControlName="plan" value="team" /> Team</label>
      </ms-fieldset>

      <ms-fieldset legend="Terms" [messages]="{ required: 'Accept the terms of use to continue' }">
        <label msChoice>
          <input type="checkbox" msCheckbox formControlName="terms" />
          I accept the terms of use
        </label>
      </ms-fieldset>

      <div>
        <button msButton type="submit">Create account</button>
      </div>

      @if (created()) {
        <p role="status">Account created.</p>
      }
    </form>
  `,
})
export class AccountForm {
  protected readonly passwordMessages: MsFieldMessages = {
    required: 'Enter a password',
    minLength: (error) => `Use at least ${msErrorDetail(error, 'minLength')} characters`,
  };

  protected readonly account = new FormGroup(
    {
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(8)]),
      confirm: new FormControl('', Validators.required),
      plan: new FormControl<string | null>(null, Validators.required),
      terms: new FormControl(false, Validators.requiredTrue),
    },
    { validators: passwordsMatch },
  );

  protected readonly created = signal(false);

  protected onSubmit(): void {
    this.created.set(this.account.valid);
  }
}
