import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MsField } from 'maestral/field';
import { MsInput } from './input';

@Component({
  imports: [ReactiveFormsModule, FormsModule, MsField, MsInput],
  template: `
    <form [formGroup]="profile">
      <ms-field id="name" label="Full name">
        <input msInput formControlName="name" />
      </ms-field>
      <ms-field id="bio" label="Bio">
        <textarea msInput formControlName="bio"></textarea>
      </ms-field>
    </form>
    <ms-field id="city" label="City">
      <input msInput [formControl]="city" />
    </ms-field>
    <ms-field id="nickname" label="Nickname">
      <input msInput name="nickname" required [(ngModel)]="nickname" />
    </ms-field>
  `,
})
class Host {
  readonly profile = new FormGroup({
    name: new FormControl('', Validators.required),
    bio: new FormControl('', Validators.minLength(10)),
  });
  readonly city = new FormControl('', { validators: Validators.required });
  nickname = '';
}

describe('MsInput with Reactive Forms and ngModel', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const field = (id: string) => {
      const host = root.querySelector<HTMLElement>(`#${id}`)!;
      return {
        label: host.querySelector('label')!,
        control: host.querySelector<HTMLInputElement>('.ms-input')!,
        error: () =>
          host.querySelector('.ms-field__error')?.textContent?.replace('Error: ', '').trim() ?? null,
      };
    };
    const type = async (control: HTMLInputElement, value: string) => {
      control.value = value;
      control.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const blur = async (control: HTMLElement) => {
      control.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    return { fixture, field, type, blur };
  }

  it('takes required from the validators and from the required attribute', async () => {
    const { field } = await setup();
    for (const id of ['name', 'city', 'nickname']) {
      expect(field(id).control.getAttribute('aria-required'), id).toBe('true');
      expect(field(id).label.querySelector('.ms-field__required'), id).not.toBeNull();
    }
    expect(field('bio').control.hasAttribute('aria-required')).toBe(false);
  });

  it('shows the first error once the user leaves the field', async () => {
    const { field, type, blur } = await setup();
    const name = field('name');
    await type(name.control, 'A');
    await type(name.control, '');
    expect(name.error()).toBeNull();

    await blur(name.control);
    expect(name.error()).toBe('This field is required');
    expect(name.control.getAttribute('aria-invalid')).toBe('true');
    expect(name.control.getAttribute('aria-describedby')).toContain('-error');

    await type(name.control, 'Ana');
    expect(name.error()).toBeNull();
    expect(name.control.hasAttribute('aria-invalid')).toBe(false);
  });

  it('describes built-in validators in plain language', async () => {
    const { field, type, blur } = await setup();
    await type(field('bio').control, 'Short');
    await blur(field('bio').control);
    expect(field('bio').error()).toBe('Enter at least 10 characters');
  });

  it('works with a standalone [formControl] and with ngModel', async () => {
    const { field, blur } = await setup();
    await blur(field('city').control);
    expect(field('city').error()).toBe('This field is required');
    await blur(field('nickname').control);
    expect(field('nickname').error()).toBe('This field is required');
  });

  it('hides errors again when the form is reset', async () => {
    const { fixture, field, blur } = await setup();
    await blur(field('name').control);
    expect(field('name').error()).not.toBeNull();
    fixture.componentInstance.profile.reset();
    await fixture.whenStable();
    expect(field('name').error()).toBeNull();
  });
});
