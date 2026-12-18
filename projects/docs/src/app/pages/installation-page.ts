import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeBlock } from '../shared/code-block';

@Component({
  selector: 'docs-installation-page',
  imports: [RouterLink, CodeBlock],
  template: `
    <h1>Installation</h1>
    <p class="lead">Three steps from a new Angular app to an accessible form.</p>

    <h2>Requirements</h2>
    <ul>
      <li>Angular 22.2 or later, with standalone components.</li>
      <li>
        Automatic validation errors work with Signal Forms, Reactive Forms and
        <code>ngModel</code>. The examples use Signal Forms;
        <a routerLink="/reactive-forms">Reactive Forms</a> has its own page.
      </li>
      <li>An evergreen browser: Maestral uses cascade layers, <code>light-dark()</code> and OKLCH colors.</li>
    </ul>

    <h2>Install the package</h2>
    <docs-code code="npm install maestral" />

    <h2>Add the stylesheet</h2>
    <p>Add Maestral's styles to your app's global styles in <code>angular.json</code>, before your own:</p>
    <docs-code [code]="stylesConfig" />
    <p>
      Maestral's styles live in cascade layers, so your styles always win without
      <code>!important</code>. Keep broad rules such as <code>a {{ '{' }} … {{ '}' }}</code> or
      <code>h2 {{ '{' }} … {{ '}' }}</code> scoped, for example to <code>:not([class])</code>, so they
      do not restyle links and headings inside components.
    </p>

    <h2>Import components</h2>
    <p>Each component has its own entry point, so your app only ships what it uses.</p>
    <docs-code [code]="imports" />

    <h2>Your first form</h2>
    <docs-code [code]="formTs" />
    <docs-code [code]="formHtml" />
    <p>
      That is all the wiring: labels, hints, <code>aria-invalid</code>, <code>aria-describedby</code>,
      error messages, the error summary and focus management follow from this markup.
    </p>

    <h2>Next steps</h2>
    <ul>
      <li><a routerLink="/components/field">Fields, inputs and selects</a></li>
      <li><a routerLink="/components/checkbox-and-radio">Checkboxes, radio buttons and fieldsets</a></li>
      <li><a routerLink="/theme">Build a theme in your brand color</a></li>
    </ul>
  `,
})
export default class InstallationPage {
  protected readonly stylesConfig = `"styles": [
  "node_modules/maestral/styles/maestral.css",
  "src/styles.css"
]`;

  protected readonly imports = `import { MsButton } from 'maestral/button';
import { MsCheckbox, MsChoice, MsRadio } from 'maestral/choice';
import { MsDialog, MsDialogClose, MsDialogTitle } from 'maestral/dialog';
import { MsErrorSummary } from 'maestral/error-summary';
import { MsField, MsFieldset } from 'maestral/field';
import { MsInput } from 'maestral/input';`;

  protected readonly formTs = `import { Component, signal } from '@angular/core';
import { FormField, email, form, required, submit } from '@angular/forms/signals';
import { MsButton } from 'maestral/button';
import { MsErrorSummary } from 'maestral/error-summary';
import { MsField } from 'maestral/field';
import { MsInput } from 'maestral/input';

@Component({
  selector: 'app-signup',
  imports: [FormField, MsButton, MsErrorSummary, MsField, MsInput],
  templateUrl: './signup.html',
})
export class Signup {
  readonly account = signal({ email: '' });

  readonly signupForm = form(this.account, (path) => {
    required(path.email, { message: 'Enter your email address' });
    email(path.email);
  });

  onSubmit(event: Event) {
    event.preventDefault();
    submit(this.signupForm, async () => {
      // send this.account() to your server
    });
  }
}`;

  protected readonly formHtml = `<form novalidate (submit)="onSubmit($event)">
  <ms-error-summary [form]="signupForm" />

  <ms-field label="Email" hint="We'll never share it.">
    <input msInput type="email" [formField]="signupForm.email" autocomplete="email" />
  </ms-field>

  <button msButton type="submit">Create account</button>
</form>`;
}
