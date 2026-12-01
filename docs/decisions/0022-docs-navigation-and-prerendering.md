# ADR-0022: Docs navigation and prerendering

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

The documentation site grew from one page to ten, with a theme builder, while
its menu stayed a flat list from the first day. On phones the menu sat above
the content as a long block. Pages were rendered only in the browser, so
search engines and link previews (for example on LinkedIn) saw an empty
shell, and every visit started with a blank page until JavaScript loaded.

## Decision

- **Menu grouped by task:** Get started (Introduction, Installation,
  Changelog), Forms, Actions and overlays, Theming. One list (`shared/nav.ts`)
  feeds the sidebar, the mobile menu and the pager, so they cannot drift.
- **Mobile menu in `msDialog`**, shown as a side sheet. The docs use their own
  component, which also exercises it on every small screen.
- **"On this page"** on wide screens, built in the browser from the rendered
  `h2` headings, with fragment links, a highlighted current section, and focus
  moved to the heading so keyboard users continue from there.
- **Previous and next links** at the end of every page, in menu order.
- **A new home page** that says what Maestral is in two lines, with the
  install command, two calls to action and the live form; installation moved
  to its own page.
- **A changelog page** rendered at build time from `CHANGELOG.md` with a small
  tested Markdown renderer: one source of truth, escaped by default, relative
  links pointed at the repository.
- **Prerendering:** `outputMode: "static"` with `@angular/ssr`; every route is
  rendered to HTML at build time and hydrated in the browser. No server runs
  in production. Unknown URLs fall back to `index.csr.html`, an empty shell,
  so the browser never hydrates the wrong page.
- **Browser-only code stays in the browser:** the table of contents and the
  focus handling after navigation check `isPlatformBrowser`, so the
  prerendered markup matches what hydration expects.

## Alternatives considered

- **Server-side rendering on every request.** Needs a running server and adds
  nothing: the pages have no per-request data.
- **Hand-written table of contents per page.** Easy to forget when a section
  is added; reading the rendered headings cannot drift.
- **A Markdown library for the changelog.** Larger than the problem; the
  changelog uses a small, known subset.
- **Search.** Ten pages fit in one menu; search can come when the site grows.

## Consequences

- Each page ships as complete HTML with its own title, which helps search
  engines, link previews and first paint.
- Plain `href="#id"` links resolve against `<base href="/">` and lead to the
  home page. In-page links use `routerLink` with `fragment`; the skip link
  handles its own jump.
- Docs-wide element styles are limited to elements without a class, so they
  never restyle headings or links inside Maestral components (ADR-0021).
- `@angular/ssr` and `@angular/platform-server` are dependencies of the
  workspace, used only to build the docs.
