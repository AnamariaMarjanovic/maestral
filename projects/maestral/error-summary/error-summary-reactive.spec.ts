import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MsField } from 'maestral/field';
import { MsInput } from 'maestral/input';
import { MsErrorSummary } from './error-summary';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const { password, confirm } = group.value as { password: string; confirm: string };
  return password && confirm && password !== confirm ? { match: 'Enter the same password twice' } : null;
}

@Component({
  imports: [ReactiveFormsModule, MsErrorSummary, MsField, MsInput],
  template: `
    <form novalidate [formGroup]="account" (ngSubmit)="submitted = submitted + 1">
      <ms-error-summary [form]="account" />
      <ms-field label="Email">
        <input msInput id="email" type="email" formControlName="email" />
      </ms-field>
      <ms-field label="Password">
        <input msInput id="password" type="password" formControlName="password" />
      </ms-field>
      <ms-field label="Confirm password">
        <input msInput id="confirm" type="password" formControlName="confirm" />
      </ms-field>
      <button type="submit">Create account</button>
    </form>
  `,
})
class Host {
  submitted = 0;
  readonly account = new FormGroup(
    {
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(8)]),
      confirm: new FormControl(''),
    },
    { validators: passwordsMatch },
  );
}

describe('MsErrorSummary with Reactive Forms', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const summary = () => root.querySelector<HTMLElement>('.ms-error-summary');
    const items = () =>
      Array.from(root.querySelectorAll<HTMLElement>('.ms-error-summary__list li')).map((li) => ({
        text: li.textContent!.trim(),
        href: li.querySelector('a')?.getAttribute('href') ?? null,
      }));
    const submitForm = async () => {
      root.querySelector('form')!.requestSubmit();
      await fixture.whenStable();
    };
    const type = async (id: string, value: string) => {
      const input = root.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    return { fixture, root, summary, items, submitForm, type };
  }

  beforeEach(() => {
    Element.prototype.scrollIntoView = () => {};
  });

  it('stays hidden until a submit attempt', async () => {
    const { summary } = await setup();
    expect(summary()).toBeNull();
  });

  it('lists every invalid field with a link and moves focus to it', async () => {
    const { summary, items, submitForm, fixture } = await setup();
    await submitForm();
    expect(fixture.componentInstance.submitted).toBe(1);
    expect(items()).toEqual([
      { text: 'This field is required', href: '#email' },
      { text: 'This field is required', href: '#password' },
    ]);
    expect(document.activeElement).toBe(summary());
  });

  it('marks every control touched, so each field shows its error too', async () => {
    const { root, submitForm } = await setup();
    await submitForm();
    const errors = Array.from(root.querySelectorAll('.ms-field__error')).map((e) => e.textContent!.trim());
    expect(errors).toEqual(['Error: This field is required', 'Error: This field is required']);
  });

  it('updates as the user fixes fields, and lists group errors without a link', async () => {
    const { items, submitForm, type } = await setup();
    await submitForm();
    await type('email', 'ana@example.com');
    await type('password', 'correct horse');
    await type('confirm', 'battery staple');
    expect(items()).toEqual([{ text: 'Enter the same password twice', href: null }]);
  });

  it('focuses the field when its link is followed', async () => {
    const { root, submitForm } = await setup();
    await submitForm();
    root.querySelector<HTMLAnchorElement>('.ms-error-summary__link')!.click();
    expect(document.activeElement).toBe(root.querySelector('#email'));
  });

  it('hides after the form is reset', async () => {
    const { fixture, summary, submitForm } = await setup();
    await submitForm();
    fixture.componentInstance.account.reset();
    await fixture.whenStable();
    expect(summary()).toBeNull();
  });
});
