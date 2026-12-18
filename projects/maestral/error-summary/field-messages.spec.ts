import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, minLength, required } from '@angular/forms/signals';
import { MsCheckbox, MsChoice } from 'maestral/choice';
import { MsField, MsFieldset, MsValidationError, provideMsErrorMessages } from 'maestral/field';
import { MsInput } from 'maestral/input';
import { MsErrorSummary } from './error-summary';

@Component({
  imports: [ReactiveFormsModule, MsErrorSummary, MsField, MsFieldset, MsInput, MsChoice, MsCheckbox],
  template: `
    <form novalidate [formGroup]="account">
      <ms-error-summary [form]="account" />
      <ms-field label="Email" [messages]="{ required: 'Enter your email address' }">
        <input msInput id="email" formControlName="email" />
      </ms-field>
      <ms-field label="Password" [messages]="passwordMessages">
        <input msInput id="password" formControlName="password" />
      </ms-field>
      <ms-field label="City">
        <input msInput id="city" formControlName="city" />
      </ms-field>
      <ms-fieldset legend="Terms" [messages]="{ required: 'Accept the terms to continue' }">
        <label msChoice><input type="checkbox" msCheckbox id="terms" formControlName="terms" /> I accept</label>
      </ms-fieldset>
    </form>
  `,
})
class ReactiveHost {
  readonly passwordMessages = {
    required: 'Enter a password',
    minLength: (error: MsValidationError) =>
      `Use at least ${(error as unknown as { minLength: number }).minLength} characters`,
  };
  readonly account = new FormGroup({
    email: new FormControl('', Validators.required),
    password: new FormControl('', [Validators.required, Validators.minLength(8)]),
    city: new FormControl('', Validators.required),
    terms: new FormControl(false, Validators.requiredTrue),
  });
}

@Component({
  imports: [FormField, MsErrorSummary, MsField, MsInput],
  template: `
    <form novalidate>
      <ms-error-summary [form]="signupForm" />
      <ms-field label="Username" [messages]="{ required: 'Choose a username', minLength: 'Too short' }">
        <input msInput id="username" [formField]="signupForm.username" />
      </ms-field>
      <ms-field label="Name" [messages]="{ required: 'Field message' }">
        <input msInput id="name" [formField]="signupForm.name" />
      </ms-field>
    </form>
  `,
})
class SignalHost {
  readonly signupForm = form(signal({ username: '', name: '' }), (path) => {
    required(path.username);
    minLength(path.username, 3);
    required(path.name, { message: 'Schema message' });
  });
}

describe('Messages per field', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = () => {};
  });

  async function render<T>(type: new () => T) {
    const fixture = TestBed.createComponent(type);
    document.body.appendChild((fixture as { nativeElement: HTMLElement }).nativeElement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    return {
      fixture,
      root,
      submit: async () => {
        root.querySelector('form')!.requestSubmit();
        await fixture.whenStable();
      },
      fieldErrors: () =>
        Array.from(root.querySelectorAll('.ms-field__error')).map((e) =>
          e.textContent!.replace('Error:', '').trim(),
        ),
      summary: () =>
        Array.from(root.querySelectorAll('.ms-error-summary__list li')).map((li) => li.textContent!.trim()),
    };
  }

  it('use the field message in the field and in the summary (Reactive Forms)', async () => {
    const { submit, fieldErrors, summary } = await render(ReactiveHost);
    await submit();
    const expected = [
      'Enter your email address',
      'Enter a password',
      'This field is required',
      'Accept the terms to continue',
    ];
    expect(fieldErrors()).toEqual(expected);
    expect(summary()).toEqual(expected);
  });

  it('accept a function for messages that need details of the error', async () => {
    const { fixture, root, submit, summary } = await render(ReactiveHost);
    await submit();
    const password = root.querySelector<HTMLInputElement>('#password')!;
    password.value = 'short';
    password.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(summary()[1]).toBe('Use at least 8 characters');
  });

  it('keep the configured messages for kinds the field does not list', async () => {
    TestBed.configureTestingModule({
      providers: [provideMsErrorMessages({ required: () => 'Polje je obavezno' })],
    });
    const { submit, summary } = await render(ReactiveHost);
    await submit();
    expect(summary()[2]).toBe('Polje je obavezno');
    expect(summary()[0]).toBe('Enter your email address');
  });

  it('let a schema message win over the field message (Signal Forms)', async () => {
    const { fixture, root, fieldErrors, summary } = await render(SignalHost);
    for (const id of ['username', 'name']) {
      root.querySelector('#' + id)!.dispatchEvent(new Event('blur'));
    }
    await fixture.whenStable();
    expect(fieldErrors()).toEqual(['Choose a username', 'Schema message']);

    root.querySelector('form')!.requestSubmit();
    await fixture.whenStable();
    expect(summary()).toEqual(['Choose a username', 'Schema message']);
  });
});
