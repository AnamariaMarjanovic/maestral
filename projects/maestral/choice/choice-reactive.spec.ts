import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MsFieldset } from 'maestral/field';
import { MsCheckbox, MsChoice, MsRadio } from './choice';

@Component({
  imports: [ReactiveFormsModule, MsFieldset, MsChoice, MsCheckbox, MsRadio],
  template: `
    <form [formGroup]="order">
      <ms-fieldset id="size" legend="Size">
        <label msChoice><input type="radio" msRadio formControlName="size" value="s" /> Small</label>
        <label msChoice><input type="radio" msRadio formControlName="size" value="l" /> Large</label>
      </ms-fieldset>
      <ms-fieldset id="terms" legend="Terms">
        <label msChoice><input type="checkbox" msCheckbox formControlName="terms" /> I agree</label>
      </ms-fieldset>
    </form>
  `,
})
class Host {
  readonly order = new FormGroup({
    size: new FormControl<string | null>(null, Validators.required),
    terms: new FormControl(false, Validators.requiredTrue),
  });
}

describe('MsRadio and MsCheckbox with Reactive Forms', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const group = (id: string) => {
      const host = root.querySelector<HTMLElement>(`#${id}`)!;
      return {
        legend: host.querySelector('legend')!,
        inputs: Array.from(host.querySelectorAll<HTMLInputElement>('input')),
        error: () =>
          host.querySelector('.ms-field__error')?.textContent?.replace('Error: ', '').trim() ?? null,
      };
    };
    return { fixture, group };
  }

  it('marks the group required from Validators.required and requiredTrue', async () => {
    const { group } = await setup();
    expect(group('size').legend.querySelector('.ms-field__required')).not.toBeNull();
    expect(group('terms').legend.querySelector('.ms-field__required')).not.toBeNull();
  });

  it('shows one error for the group after it is touched, and clears it', async () => {
    const { fixture, group } = await setup();
    const size = group('size');
    size.inputs[0].dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(size.error()).toBe('This field is required');
    expect(size.inputs.every((input) => input.getAttribute('aria-invalid') === 'true')).toBe(true);

    size.inputs[1].click();
    await fixture.whenStable();
    expect(size.error()).toBeNull();
    expect(fixture.componentInstance.order.value.size).toBe('l');
  });
});
