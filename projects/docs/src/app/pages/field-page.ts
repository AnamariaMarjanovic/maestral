import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormField, form, minLength, required } from '@angular/forms/signals';
import { MsField } from 'maestral/field';
import { MsInput } from 'maestral/input';
import { ApiRow, ApiTable } from '../shared/api-table';
import { DocExample } from '../shared/doc-example';

@Component({
  selector: 'docs-field-page',
  imports: [FormField, MsField, MsInput, ApiTable, DocExample, RouterLink],
  template: `
    <h1>Field and input</h1>
    <p class="lead">
      <code>&lt;ms-field&gt;</code> gives a control its label, hint and error message, and connects
      them for screen readers. <code>msInput</code> styles native inputs, text areas and selects.
    </p>
    <pre><code>{{ imports }}</code></pre>

    <h2>Basic field</h2>
    <p>
      The label is connected to the input, so clicking it focuses the input and screen readers
      announce it. The hint is announced as the input's description.
    </p>
    <docs-example [code]="basic">
      <div class="docs-stack">
        <ms-field label="Full name" hint="As it appears on your ID.">
          <input msInput autocomplete="name" />
        </ms-field>
      </div>
    </docs-example>

    <h2>Validation with Signal Forms</h2>
    <p>
      Bind the control with <code>[formField]</code> and the field does the rest: the asterisk and
      <code>aria-required</code> come from <code>required()</code>, and errors appear once the user
      leaves the field, never while they are still typing. Type a short username and press Tab.
    </p>
    <docs-example [code]="validation">
      <div class="docs-stack">
        <ms-field label="Username" hint="At least 3 characters.">
          <input msInput [formField]="signupForm.username" autocomplete="username" />
        </ms-field>
      </div>
    </docs-example>
    <pre><code>{{ validationTs }}</code></pre>
    <p>
      Using <code>formControlName</code> or <code>ngModel</code>? It works the same way; see
      <a routerLink="/reactive-forms">Reactive Forms</a>.
    </p>

    <h2>Explicit error</h2>
    <p>
      Set <code>error</code> to show a message that does not come from validation, for example
      one returned by a server. It takes precedence over validation errors.
    </p>
    <docs-example [code]="explicit">
      <div class="docs-stack">
        <ms-field label="Email" error="This email address is already registered">
          <input msInput type="email" value="ana@example.com" />
        </ms-field>
      </div>
    </docs-example>

    <h2>Select</h2>
    <p>
      <code>msInput</code> also styles a native <code>&lt;select&gt;</code>, with the same label,
      validation and error wiring. Start with an empty option so nothing is chosen by accident.
    </p>
    <docs-example [code]="select">
      <div class="docs-stack">
        <ms-field label="Country">
          <select msInput [formField]="signupForm.country" autocomplete="country-name">
            <option value="">Choose a country</option>
            <option value="hr">Croatia</option>
            <option value="it">Italy</option>
            <option value="at">Austria</option>
          </select>
        </ms-field>
      </div>
    </docs-example>

    <h2>Text area</h2>
    <docs-example [code]="textarea">
      <div class="docs-stack">
        <ms-field label="Message">
          <textarea msInput></textarea>
        </ms-field>
      </div>
    </docs-example>

    <h2>Error messages</h2>
    <p>
      Built-in validators have plain English messages that say what to do. To translate or reword
      them for the whole app, provide your own per error kind; the rest keep their defaults.
    </p>
    <pre><code>{{ messages }}</code></pre>
    <p>
      A generic "This field is required" does not say which field, which matters most in the
      error summary. Give a field its own messages with <code>messages</code>: a text, or a
      function when the message needs details of the error. The error summary uses the same
      words.
    </p>
    <pre><code>{{ fieldMessages }}</code></pre>
    <p>
      When several apply, the most specific wins: a <code>message</code> set in the schema or
      returned by a validator, then the field's <code>messages</code>, then the configured
      messages.
    </p>

    <h2>Accessibility</h2>
    <ul>
      <li>Order is label, hint, error, control, so the hint and error are read before the control and are not hidden by autofill popups or the on-screen keyboard.</li>
      <li>Errors start with a visually hidden "Error:" so screen readers announce them as errors.</li>
      <li>The invalid state is shown with a thicker border as well as color.</li>
      <li>Only the first error is shown. Fixing it may reveal the next one.</li>
      <li>Use <code>novalidate</code> on forms so browser bubbles do not compete with these messages.</li>
    </ul>

    <h2>API</h2>
    <docs-api-table caption="MsField inputs" [rows]="fieldApi" />
    <docs-api-table caption="MsInput inputs" [rows]="inputApi" />
    <docs-api-table caption="Error message helpers" [rows]="messageApi" />
  `,
})
export default class FieldPage {
  protected readonly signup = signal({ username: '', country: '' });
  protected readonly signupForm = form(this.signup, (path) => {
    required(path.username);
    minLength(path.username, 3);
    required(path.country, { message: 'Choose your country' });
  });

  protected readonly imports = `import { MsField } from 'maestral/field';
import { MsInput } from 'maestral/input';`;

  protected readonly basic = `<ms-field label="Full name" hint="As it appears on your ID.">
  <input msInput autocomplete="name" />
</ms-field>`;

  protected readonly validation = `<ms-field label="Username" hint="At least 3 characters.">
  <input msInput [formField]="signupForm.username" autocomplete="username" />
</ms-field>`;

  protected readonly validationTs = `readonly signup = signal({ username: '' });

readonly signupForm = form(this.signup, (path) => {
  required(path.username);
  minLength(path.username, 3);
});`;

  protected readonly explicit = `<ms-field label="Email" error="This email address is already registered">
  <input msInput type="email" />
</ms-field>`;

  protected readonly select = `<ms-field label="Country">
  <select msInput [formField]="signupForm.country" autocomplete="country-name">
    <option value="">Choose a country</option>
    <option value="hr">Croatia</option>
    <option value="it">Italy</option>
    <option value="at">Austria</option>
  </select>
</ms-field>`;

  protected readonly textarea = `<ms-field label="Message">
  <textarea msInput></textarea>
</ms-field>`;

  protected readonly messages = `// app.config.ts
import { msErrorDetail, provideMsErrorMessages } from 'maestral/field';

providers: [
  provideMsErrorMessages({
    required: () => 'Polje je obavezno',
    minLength: (error) => 'Unesite barem ' + msErrorDetail(error, 'minLength') + ' znakova',
  }),
]`;

  protected readonly fieldMessages = `<ms-field label="Email" [messages]="{ required: 'Enter your email address' }">
  <input msInput type="email" formControlName="email" />
</ms-field>

<ms-field label="Password" [messages]="passwordMessages">
  <input msInput type="password" formControlName="password" />
</ms-field>

// In the component
readonly passwordMessages: MsFieldMessages = {
  required: 'Enter a password',
  minLength: (error) => 'Use at least ' + msErrorDetail(error, 'minLength') + ' characters',
};`;

  protected readonly fieldApi: ApiRow[] = [
    { name: 'label', type: 'string', description: 'Required. Text of the label.' },
    { name: 'hint', type: 'string', description: 'Extra guidance shown under the label.' },
    { name: 'error', type: 'string', description: 'Explicit error message. Wins over validation errors.' },
    { name: 'required', type: 'boolean', default: 'false', description: 'Marks the field as required without a required() rule.' },
    { name: 'messages', type: 'MsFieldMessages', description: 'Messages for this field by error kind, as text or a function. Used by the error summary too.' },
  ];

  protected readonly inputApi: ApiRow[] = [
    { name: 'id', type: 'string', description: 'Custom id. When omitted, one is generated and the label follows it either way.' },
    { name: 'selector', type: 'input, textarea, select', description: 'Native elements msInput can be placed on.' },
  ];

  protected readonly messageApi: ApiRow[] = [
    { name: 'provideMsErrorMessages()', type: '(messages: MsErrorMessages) => Provider', description: 'Overrides or translates messages per error kind.' },
    { name: 'msErrorDetail()', type: '(error, key: string) => unknown', description: 'Reads a detail such as minLength from an error, for messages that mention it.' },
    { name: 'MS_DEFAULT_ERROR_MESSAGES', type: 'MsErrorMessages', description: 'The built-in English messages.' },
    { name: 'MsFieldMessages', type: 'Record<string, string | MsErrorMessageFn>', description: 'Type of the messages input on ms-field and ms-fieldset.' },
  ];
}
