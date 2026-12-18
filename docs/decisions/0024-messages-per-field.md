# ADR-0024: Error messages per field

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

Signal Forms let a rule carry its own message
(`required(path.email, { message: 'Enter your email address' })`).
Reactive Forms and `ngModel` have no such place: `Validators.required`
returns `{ required: true }`. With only app-wide messages per error kind
(ADR-0013), a Reactive Forms error summary read "This field is required" five
times. A summary that does not say which field is wrong defeats its purpose;
public-sector guidance asks for a specific message per field, such as "Enter
your email address".

## Decision

- **A `messages` input on `<ms-field>` and `<ms-fieldset>`**, keyed by error
  kind. A value is a text, or a function for messages that mention details
  of the error. It lives next to the label in the template, where the words
  for that field are written anyway, and works the same for every form
  system.
- **Most specific wins:** a message carried by the error itself (Signal Forms
  schema, custom validator), then the field's `messages`, then the configured
  messages (`provideMsErrorMessages`), then the fallback.
- **The error summary asks the field.** Each control tells its field which
  native element it is; the field registers itself as the message source
  for that element (a `WeakMap`). The summary already knows the element of
  every error, so it uses the field's words, and the summary and the field
  always match.
- **`msErrorDetail()` is public**, so a message function can read a limit such
  as `minLength` without casting.

## Alternatives considered

- **A wrapper validator such as `msMessage(Validators.required, '...')`.**
  Keeps the message next to the rule, but `hasValidator(Validators.required)`
  no longer recognises the wrapped function, so the asterisk would be lost,
  and Angular offers no public way to see through the wrapper.
- **Building the message from the label ("Email is required").** Reads
  poorly in many languages and in many fields ("Terms is required").
- **Messages on the error summary only.** The field and the summary would
  then say different things about the same problem.

## Consequences

- Reactive Forms and `ngModel` forms get specific messages without changing
  their validators.
- One more place for messages, with a documented order of precedence.
- A control's element is linked to one field at a time; moving a control
  between fields after it is rendered keeps the first field's messages until
  the new field registers it.
