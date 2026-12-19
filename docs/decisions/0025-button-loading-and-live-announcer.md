# ADR-0025: Button loading state and live announcer

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

While a form is being sent, people press the button again, and the request
goes out twice. The common fix, `disabled` during the request, has two
problems: a disabled button loses keyboard focus, which drops to the start
of the page, and screen reader users get no sign that anything is happening.
A spinner that replaces the label also changes the button's width, so the
layout jumps.

## Decision

- **A `loading` input on `msButton`.** While it is true, the button gets
  `aria-disabled="true"` instead of `disabled`, so it stays focusable and in
  the tab order. A capture-phase click listener on the element blocks every
  activation, including form submission and `(click)` bindings, because
  capture listeners on the target run before all other listeners there.
- **The label stays in the DOM** with a transparent color and a spinner on
  top, so the width and the accessible name do not change. A loading button
  is not faded like a disabled one: it is busy, not unavailable.
- **Motion:** with `prefers-reduced-motion`, the spinner pulses instead of
  turning. In forced-colors mode the label is kept hidden and the spinner
  uses system colors.
- **Announcement:** when loading starts, `loadingLabel` ("Saving…") is
  announced through a polite live region. `aria-busy` was not used: screen
  readers do not announce it on a button.
- **`MsLiveAnnouncer` in its own entry point, `maestral/live-announcer`.**
  It keeps one hidden live region per politeness at the end of `<body>`,
  created on first use and reused, and clears the text before setting it, so
  the same message can be announced twice. Toasts will use it as well, and
  apps can use it directly. It does nothing on the server.

## Alternatives considered

- **`disabled` while loading.** Loses focus and says nothing.
- **Swapping the label for "Saving…".** Changes the width, and screen readers
  do not reliably announce a name change on the focused element.
- **Angular CDK's `LiveAnnouncer`.** Works well, but would make the CDK a
  dependency for one small service.

## Consequences

- The result of the action still has to be communicated by the app, for
  example in a status message or a toast; the button only covers the wait.
- `msButton` now depends on `maestral/live-announcer`.
