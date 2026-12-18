# ADR-0023: Reactive Forms and ngModel support

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

Maestral read validation state only from Signal Forms (ADR-0013). Most
Angular applications in production use Reactive Forms (`FormGroup`,
`formControlName`), and many older screens use `ngModel`. Teams cannot
rewrite every form before adopting a component library, so a forms-first
library that ignores them cannot be used where it is needed most.

Both systems expose `NgControl` on the bound element. Unlike Signal Forms,
the public state of `AbstractControl` (`touched`, `errors`) is not reactive;
changes are announced through `control.events`, available since Angular 18.

## Decision

- **One adapter, `injectMsNgControlState()`, in `maestral/field`.** It injects
  `NgControl` from the host element and turns the control into the same
  `MsFormFieldStateLike` shape that Signal Forms fields already have. Every
  control event bumps a version signal, so the existing computed signals
  (`msVisibleErrors`, `msValidationRequired`) and `<ms-field>` work
  unchanged.
- **Signal Forms win when both are present.** `[formField]` also provides
  `NgControl` for compatibility, so `MsInput` and the choice controls read
  `NgControl` only when there is no `FormField`.
- **Connect in `ngAfterContentInit`.** `formControlName` finds its control in
  its own `ngOnChanges`, and directive order on an element is not something
  users should have to think about. By `ngAfterContentInit` every directive
  on the element has run its first hooks.
- **Same error kinds as Signal Forms.** `minlength` and `maxlength` become
  `minLength` and `maxLength`, with the limit under the same property name, so
  one `provideMsErrorMessages()` call translates both systems. A custom
  validator can carry its message as the error value or its `message`
  property.
- **Required** comes from `Validators.required`, `Validators.requiredTrue`
  or the `required` attribute (which is how template-driven forms add it).
- **The error summary accepts a `FormGroup`.** It walks the control tree in
  order; a group's own error (from a cross-field validator) is listed without
  a link, because no field owns it. On a submit attempt it calls
  `markAllAsTouched()`, matching what `submit()` does in Signal Forms, so the
  summary and the field messages agree.
- **Linking from the summary** uses a registry of the element each control
  was first bound to through a Maestral directive, held in a `WeakMap` so it
  never keeps a control or element alive.

## Alternatives considered

- **A separate `maestral/reactive-forms` entry point with its own
  directives.** Users would need different selectors depending on the form
  system, and every component would exist twice.
- **Reading Angular's internal signals on `AbstractControl`.** They exist
  in Angular 22 but are private and may change in any release.
- **Polling the control in `ngDoCheck`.** Works without events but runs on
  every change detection and does not fit zoneless applications.
- **Leaving `markAllAsTouched()` to the user.** The summary would then appear
  while field messages stayed hidden, which contradicts the pattern.

## Consequences

- The same templates work with Signal Forms, Reactive Forms and `ngModel`.
- `maestral/field` now imports `@angular/forms` at runtime. It was already a
  peer dependency, so installations do not change.
- Replacing the `FormControl` instance bound to an element after it is first
  rendered is not followed; that pattern is rare and can be revisited.
- Controls bound without a Maestral directive still appear in the summary,
  but without a link.
