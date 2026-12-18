import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountForm } from '../examples/account-form/account-form';
import { ApiRow, ApiTable } from '../shared/api-table';

@Component({
  selector: 'docs-reactive-forms-page',
  imports: [AccountForm, ApiTable, RouterLink],
  template: `
    <h1>Reactive Forms</h1>
    <p class="lead">
      Every form component works with Reactive Forms and <code>ngModel</code> as well as with
      Signal Forms. Bind the control the way you always do; labels, errors and the error summary
      follow.
    </p>

    <h2>Example</h2>
    <p>
      Press <strong>Create account</strong> with empty fields, then fix them one by one. Type two
      different passwords to see an error that belongs to the whole form.
    </p>
    <docs-account-form />

    <h2>Usage</h2>
    <p>
      Put <code>msInput</code>, <code>msRadio</code> or <code>msCheckbox</code> on the element
      that has <code>formControlName</code>, <code>[formControl]</code> or
      <code>[(ngModel)]</code>. Nothing else changes.
    </p>
    <pre><code>{{ usage }}</code></pre>
    <pre><code>{{ usageTs }}</code></pre>

    <h2>What Maestral reads</h2>
    <ul>
      <li>
        <strong>Required:</strong> <code>Validators.required</code>,
        <code>Validators.requiredTrue</code> or the <code>required</code> attribute show the
        asterisk and set <code>aria-required</code>.
      </li>
      <li>
        <strong>Errors:</strong> shown once the control is touched, the same moment as with Signal
        Forms. Built-in validators get the same plain-language messages, and
        <code>provideMsErrorMessages()</code> translates both form systems at once. Give each
        field its own words with <code>messages</code>, as in the example.
      </li>
      <li>
        <strong>Reset:</strong> <code>form.reset()</code> clears touched, so errors and the summary
        disappear until the next attempt.
      </li>
    </ul>

    <h2>Custom validators</h2>
    <p>
      Return the message as the error value, or as its <code>message</code> property, and Maestral
      shows it. Otherwise it looks up the error key in the configured messages.
    </p>
    <pre><code>{{ customValidator }}</code></pre>

    <h2>Error summary</h2>
    <p>
      Give <code>&lt;ms-error-summary&gt;</code> the <code>FormGroup</code>. On a submit attempt
      it calls <code>markAllAsTouched()</code>, as <code>submit()</code> does in Signal Forms, so
      every field shows its error too. Errors of the group itself, from cross-field validators,
      are listed without a link, because no single field owns them. See
      <a routerLink="/components/error-summary">Error summary</a> for the pattern.
    </p>

    <h2>Things to know</h2>
    <ul>
      <li>
        Links in the summary need a Maestral directive on the control, which is how the summary
        finds the element.
      </li>
      <li>
        Without the summary, call <code>markAllAsTouched()</code> in your submit handler, as
        usual with Reactive Forms, so errors appear after a failed submit.
      </li>
    </ul>

    <h2>API</h2>
    <docs-api-table caption="Reactive Forms helpers from maestral/field" [rows]="api" />
  `,
})
export default class ReactiveFormsPage {
  protected readonly usage = `<form novalidate [formGroup]="account" (ngSubmit)="onSubmit()">
  <ms-error-summary [form]="account" />

  <ms-field label="Email" [messages]="{ required: 'Enter your email address' }">
    <input msInput type="email" formControlName="email" />
  </ms-field>

  <ms-fieldset legend="Plan" [messages]="{ required: 'Choose a plan' }">
    <label msChoice><input type="radio" msRadio formControlName="plan" value="free" /> Free</label>
    <label msChoice><input type="radio" msRadio formControlName="plan" value="team" /> Team</label>
  </ms-fieldset>

  <button msButton type="submit">Create account</button>
</form>`;

  protected readonly usageTs = `readonly account = new FormGroup({
  email: new FormControl('', [Validators.required, Validators.email]),
  plan: new FormControl<string | null>(null, Validators.required),
});`;

  protected readonly customValidator = `function postcode(control: AbstractControl): ValidationErrors | null {
  return /^\\d{5}$/.test(control.value)
    ? null
    : { postcode: 'Enter a postcode with 5 digits, like 51000' };
}`;

  protected readonly api: ApiRow[] = [
    {
      name: 'msErrorsFromValidationErrors()',
      type: '(errors: ValidationErrors | null) => MsValidationError[]',
      description: "Converts Angular's errors object to Maestral's error list, with Signal Forms kinds.",
    },
    {
      name: 'injectMsNgControlState()',
      type: '() => { state, connect() }',
      description: 'For your own control directives: the state of the NgControl on the same element.',
    },
  ];
}
