# Changelog

All notable changes to this project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Every entry says **what** changed and **why**. Larger architectural choices are
recorded as decision records in [`docs/decisions/`](docs/decisions/README.md)
and linked from here.

## [Unreleased]

## [0.4.0] - 2026-12-18

### Added

- **`loading` on `msButton`**, with `loadingLabel`. While an action runs,
  the button keeps its width and keyboard focus, shows a spinner (a pulse
  with reduced motion), ignores further clicks so a form is not sent twice,
  and announces "Saving…" to screen readers. It uses `aria-disabled`, not
  `disabled`, because a disabled button drops focus to the start of the page
  ([ADR-0025](docs/decisions/0025-button-loading-and-live-announcer.md)).
- **`maestral/live-announcer`**: `MsLiveAnnouncer.announce(message)` tells
  screen reader users about something that happened without moving focus,
  through a polite or assertive live region.

## [0.4.0] - 2026-12-18

### Added

- **Reactive Forms and `ngModel` support.** `msInput`, `msCheckbox` and
  `msRadio` now read validation state from `formControlName`,
  `[formControl]` and `[(ngModel)]` as well as from Signal Forms, so
  `<ms-field>` and `<ms-fieldset>` show the asterisk and errors in existing
  applications without rewriting their forms. Built-in validator errors get
  the same messages as Signal Forms, and a custom validator can return its
  own message ([ADR-0023](docs/decisions/0023-reactive-forms-support.md)).
- **`<ms-error-summary>` accepts a Reactive Forms `FormGroup`.** It lists
  every invalid control in order, lists cross-field errors of the group
  without a link, and marks every control as touched on a submit attempt, so
  the summary and the field messages agree.
- **`injectMsNgControlState()` and `msErrorsFromValidationErrors()`** in
  `maestral/field`, for building your own control directives on the same
  behaviour.
- **`messages` input on `<ms-field>` and `<ms-fieldset>`**, such as
  `[messages]="{ required: 'Enter your email address' }"`, as a text or a
  function. A generic "This field is required" does not say which field is
  wrong, which matters most in the error summary; Reactive Forms had no place
  for a specific message. The error summary uses the field's words, so both
  always say the same. A message from the schema or a validator still wins
  ([ADR-0024](docs/decisions/0024-messages-per-field.md)).
- **`msErrorDetail()`** reads a detail such as `minLength` from an error,
  for messages that mention the limit.

### Fixed

- **Error message example in the docs.** It read `error['minLength']`,
  which does not compile with strict TypeScript; it now uses
  `msErrorDetail()`.

## [0.3.0] - 2026-11-26

### Added

- **`maestral/dialog`**: `dialog[msDialog]` on the native `<dialog>`
  element, with `msDialogTitle`, `msDialogClose` and `msDialogActions`. The
  browser makes the page inert, closes the dialog on Escape and moves focus
  in; Maestral adds `[(open)]`, a `(closed)` output with the value of the
  button that closed it, closing on a backdrop click, an accessible name from
  the title, returning focus to the element that opened it, no page
  scrolling while open, and an opening animation that respects reduced motion
  ([ADR-0021](docs/decisions/0021-dialog.md)).
- **`--ms-color-backdrop` and `--ms-shadow-overlay` tokens** for overlays,
  with light and dark values.

### Fixed

- **`<ms-error-summary>` hides after the form is reset.** It stayed visible
  with the old errors when a form was reset, for example when a dialog with a
  form was opened again. It now shows only while the form is touched.

## [0.2.1] - 2026-11-26

### Fixed

- **Checkboxes stay square in pill-shaped themes.** Their radius was half
  the control radius, so `--ms-radius-sail: 9999px` made them circles that
  looked like radio buttons. The radius is now capped. Found with the new
  theme builder on the docs site.

## [0.2.0] - 2026-11-26

### Added

- **Select support in `msInput`**: `select[msInput]` gets the sail shape, a
  theme-aware chevron, label wiring and validation errors like any other
  control ([ADR-0019](docs/decisions/0019-choice-controls-and-fieldset.md)).
- **`maestral/choice`** with `msCheckbox`, `msRadio` and `msChoice`: native
  checkboxes and radio buttons with a custom look (the checkbox is a small
  sail), keyboard behaviour unchanged, and system controls in Windows High
  Contrast mode. `msChoice` lays out a label beside its control.
- **`<ms-fieldset>`** in `maestral/field`: a native fieldset and legend for
  radio groups and checkbox groups, with hint, required marker and one error
  for the group, taken from Signal Forms validation.
- **Error summary links to radio and checkbox groups**: every checkbox and
  radio gets a generated id, and activating the link scrolls the whole
  fieldset into view.
- **`msVisibleErrors()` and `msValidationRequired()`** helpers in
  `maestral/field`, so custom controls can follow the same "errors after
  touch" rule.

### Changed

- `msInput` connects to its `<ms-field>` in `ngOnInit` instead of the
  constructor, after Angular has set `[formField]` on the element.

## [0.1.1] - 2026-11-25

### Added

- **Links to the documentation site** in the package README and as the
  package's `homepage`, plus a `bugs` link to GitHub issues, so the npm page
  points to live examples and to where problems can be reported.

## [0.1.0] - 2026-11-12

First public release.

### Added

- **Package README** with installation, usage, theming and translation
  examples, shown on npm.
- **Release process**: continuous integration checks tests, builds and the
  package contents on every push; later releases are staged on npm from CI
  through trusted publishing and approved with 2FA
  ([ADR-0017](docs/decisions/0017-release-process.md)).
- **Toggle button state** for `msButton`: `aria-pressed="true"` shows the
  selected option with a primary border and subtle primary background, so
  the state is visible without relying on color alone, and with system
  highlight colors in Windows High Contrast mode. Found while building the
  docs theme switch.
- **`<ms-error-summary>` component** (`maestral/error-summary`). After a
  submit attempt with errors it lists every invalid field at the top of the
  form and moves focus to the list, so keyboard and screen reader users learn
  straight away that something needs fixing and how much. Each item links to
  its field: activating it scrolls the label into view and focuses the
  control. Items disappear as fields are fixed. Follows the GOV.UK error
  summary pattern ([ADR-0014](docs/decisions/0014-error-summary.md)).
- **Automatic validation errors from Signal Forms.** When a control inside
  `<ms-field>` is bound with `[formField]`, the field shows its validation
  error without any extra wiring. Errors appear once the field is touched
  (on blur or on submit), never while the user is still typing, and
  disappear as soon as the value is valid. One message is shown at a time
  ([ADR-0013](docs/decisions/0013-signal-forms-integration.md)).
- **Error messages for built-in validators** (`required`, `email`,
  `minLength`, `maxLength`, `min`, `max`, `pattern`) in plain English that
  say what to do. A `message` set in the form schema takes precedence.
- **`provideMsErrorMessages()`** to override or translate messages per
  error kind, for example `provideMsErrorMessages({ required: () => 'Polje
  je obavezno' })`.
- **Required state from the schema**: a `required()` rule shows the
  asterisk and sets `aria-required` without repeating `required` on
  `<ms-field>`.
- **`@angular/forms` peer dependency**, needed by `maestral/input` for the
  Signal Forms integration. `maestral/field` itself does not import it.
- **`<ms-field>` component** (`maestral/field`) that renders a label, an
  optional hint and an optional error message around a form control, and
  wires their ids and ARIA attributes automatically. Order is label, hint,
  error, control, so the hint and error are read before the control and are
  not covered by autofill popups or the on-screen keyboard. Errors carry a
  visually hidden "Error:" prefix for screen readers. Required fields get
  `aria-required` and a decorative asterisk
  ([ADR-0012](docs/decisions/0012-form-field-anatomy.md)).
- **`msInput` directive** (`maestral/input`) for native `<input>` and
  `<textarea>`, with the sail shape. Inside `<ms-field>` it receives its id,
  `aria-describedby`, `aria-invalid` and `aria-required` from the field; a
  custom `id` on the control is kept and the label follows it. The invalid
  state uses a thicker border as well as the danger color, so it is not
  communicated by color alone.
- **`--ms-color-border-control` token** for form control boundaries. The
  existing `--ms-color-border` is only 1.29:1 against the background, fine
  for decoration but too faint to show where a field is. The new token meets
  the WCAG 1.4.11 minimum of 3:1 (4.65:1 light, 3.24:1 dark).
- **`styles/base.css`** in the `maestral.base` layer, starting with the
  `.ms-visually-hidden` utility used for screen-reader-only text.
- **`msButton` directive** (`maestral/button`) with `primary`, `secondary`,
  `ghost` and `danger` variants and `sm`, `md`, `lg` sizes.
  Applied to native `<button>` and `<a>` elements only, so keyboard handling,
  form submission and screen reader semantics come from the browser
  ([ADR-0002](docs/decisions/0002-native-elements-and-attribute-directives.md)).
  The selector deliberately rejects other elements (e.g. `<div msButton>`),
  turning an accessibility mistake into a compile error.
- **Button styles** in `styles/components/button.css`, in the
  `maestral.components` layer, using the sail shape (see Changed). Variants only swap four private custom
  properties (`--_bg`, `--_bg-hover`, `--_fg`, `--_border`) instead of
  repeating rules, which keeps each variant to a few lines and makes new
  variants cheap. Includes a visible `:focus-visible` ring, disabled and
  `aria-disabled` states, and a `forced-colors` fallback for Windows High
  Contrast. All variant color pairs were checked against WCAG 2.2 AA in
  light and dark mode.
- **Secondary entry point per component**, starting with `maestral/button`,
  so apps only ship what they import
  ([ADR-0005](docs/decisions/0005-secondary-entry-points.md)).
- **Design tokens** in `styles/tokens.css`: a primitive palette and a semantic
  layer (colors, radius, spacing, control height, typography, motion).
  Components may only use semantic tokens, so themes and dark mode can change
  the look without touching components
  ([ADR-0004](docs/decisions/0004-two-tier-design-tokens.md)).
- **Automatic dark mode** via `color-scheme` and `light-dark()`, with a manual
  override through `data-ms-theme="light" | "dark"` on any ancestor.
- **Reduced motion support**: durations drop to `0ms` under
  `prefers-reduced-motion: reduce`.
- **Stylesheet entry point** `maestral/styles/maestral.css` that declares the
  layer order `maestral.tokens, maestral.base, maestral.components`. Consumer
  styles outside any layer always win, without `!important`
  ([ADR-0003](docs/decisions/0003-framework-free-css-in-cascade-layers.md)).
- **Package metadata** in `projects/maestral/package.json`: description,
  license, author, repository, keywords, `sideEffects` for CSS and an
  `exports` entry for `./styles/*` so modern bundlers allow importing the
  stylesheets.
- **`docs` application** as the future documentation site, component
  showcase and theme generator
  ([ADR-0007](docs/decisions/0007-custom-docs-app-instead-of-storybook.md)).
  It reads the library from source through `tsconfig.app.json` paths, so
  changes show up instantly without a separate watch build
  ([ADR-0008](docs/decisions/0008-docs-app-consumes-library-from-source.md)).
- **MIT license**, copied into the library so it ships with the npm package
  ([ADR-0010](docs/decisions/0010-mit-license-and-english-as-project-language.md)).
- **Workspace** generated with Angular CLI 22 without a default application,
  plus `CLAUDE.md` and Angular MCP server configuration for AI-assisted
  development.

### Changed

- **New visual identity: the sail**
  ([ADR-0011](docs/decisions/0011-visual-identity-sail.md)). The first teal
  palette with evenly rounded corners looked too much like other recent
  libraries. Controls now round three corners (`--ms-radius-sail`) and keep
  the bottom inline-start corner sharp (`--ms-radius-tack`), like a sail
  filled by the maestral wind. The sharp corner uses a logical property, so
  it mirrors in right-to-left layouts.
- **Palette replaced**: Adriatic indigo primary and cool slate neutrals
  instead of teal and gray. All semantic color pairs were recomputed and pass
  WCAG 2.2 AA in light and dark mode (lowest pair 6.57:1).
- `--ms-radius-md` and `--ms-radius-lg` raised to `8px` and `14px` to match
  the softer sail corners on surfaces.

### Removed

- `--ms-teal-*` and `--ms-gray-*` primitive tokens, replaced by
  `--ms-indigo-*` and `--ms-slate-*`.
- Generated placeholder `Maestral` component and its spec from the primary
  entry point. Components live in their own secondary entry points; the
  primary entry point now only exports `MAESTRAL_VERSION`.
- Angular's default welcome page in the `docs` app. It hardcoded colors for a
  light background and was unreadable in dark mode; it was replaced with a
  page that uses the library's own tokens.

### Fixed

- Wrong stylesheet path in `angular.json` (`styles/styles.css` →
  `styles/maestral.css`) that broke the `docs` build.

[Unreleased]: https://github.com/AnamariaMarjanovic/maestral/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/AnamariaMarjanovic/maestral/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/AnamariaMarjanovic/maestral/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/AnamariaMarjanovic/maestral/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/AnamariaMarjanovic/maestral/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/AnamariaMarjanovic/maestral/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/AnamariaMarjanovic/maestral/releases/tag/v0.1.0
