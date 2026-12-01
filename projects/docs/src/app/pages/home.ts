import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MsButton } from 'maestral/button';
import { ContactForm } from '../examples/contact-form/contact-form';
import { CodeBlock } from '../shared/code-block';

@Component({
  selector: 'docs-home',
  imports: [RouterLink, MsButton, ContactForm, CodeBlock],
  template: `
    <section class="hero">
      <h1 class="hero__title">Forms that help people.<br />Themes that pass contrast.</h1>
      <p class="hero__lead">
        Maestral is an Angular component library built on native elements. Labels, errors and
        focus are wired up for you, and every color pair meets WCAG 2.2 AA in light and dark mode.
      </p>
      <div class="hero__actions">
        <a msButton size="lg" routerLink="/installation">Get started</a>
        <a msButton size="lg" variant="secondary" routerLink="/theme">Build a theme</a>
      </div>
      <docs-code class="hero__install" code="npm install maestral" />
    </section>

    <ul class="features">
      <li class="feature">
        <svg class="feature__icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="4" width="18" height="5" rx="1.5" />
          <rect x="3" y="13" width="18" height="5" rx="1.5" />
          <path d="M6 21h6" />
        </svg>
        <h2 class="feature__title">Forms first</h2>
        <p>
          Errors appear when a field is left, never while typing. After a failed submit, an error
          summary lists every problem and takes people to each one.
        </p>
      </li>
      <li class="feature">
        <svg class="feature__icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="4.5" r="2" />
          <path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3.5 6M12 15l3.5 6" />
        </svg>
        <h2 class="feature__title">Native elements</h2>
        <p>
          <code>&lt;button msButton&gt;</code> is a real button and the dialog is a real
          <code>&lt;dialog&gt;</code>, so keyboards, forms and screen readers just work.
        </p>
      </li>
      <li class="feature">
        <svg class="feature__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.4-2l-.4-1a1.6 1.6 0 0 1 1.5-2.2H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z" />
          <circle cx="7.5" cy="11" r="1" />
          <circle cx="10.5" cy="7" r="1" />
          <circle cx="15" cy="7.5" r="1" />
        </svg>
        <h2 class="feature__title">Themes that pass</h2>
        <p>
          Every color, radius and size is a token. The theme builder turns one brand color into a
          full palette and checks its contrast for you.
        </p>
      </li>
    </ul>

    <h2>See it work</h2>
    <p>
      Press <strong>Send</strong> without filling in the form, then follow the links in the summary.
      Try it with a keyboard or a screen reader too.
    </p>
    <div class="demo">
      <docs-contact-form />
    </div>

    <h2>Why the name</h2>
    <p>
      The maestral is the steady summer wind of the Adriatic: reliable, pleasant and never in the
      way. The logo is its wind in a sail, and every control keeps one sharp corner, like a sail's
      tack. The reasons behind every decision are
      <a href="https://github.com/AnamariaMarjanovic/maestral/tree/main/docs/decisions">on record</a>.
    </p>
  `,
  styles: `
    .hero {
      padding-block: var(--ms-space-6) var(--ms-space-8);
    }

    .hero__title {
      margin: 0 0 var(--ms-space-4);
      font-size: clamp(2rem, 4vw + 1rem, 3.25rem);
      line-height: 1.1;
      letter-spacing: -0.02em;
    }

    .hero__title:focus {
      outline: none;
    }

    .hero__lead {
      max-width: 38rem;
      margin: 0 0 var(--ms-space-6);
      font-size: var(--ms-text-lg);
      color: var(--ms-color-text-muted);
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ms-space-3);
      margin-block-end: var(--ms-space-6);
    }

    .hero__install {
      display: block;
      max-width: 24rem;
    }

    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
      gap: var(--ms-space-4);
      max-width: none;
      margin: 0 0 var(--ms-space-8);
      padding: 0;
      list-style: none;
    }

    .feature {
      padding: var(--ms-space-6);
      background: var(--ms-color-surface);
      border: 1px solid var(--ms-color-border);
      border-radius: var(--ms-radius-lg);
    }

    .feature__icon {
      inline-size: 1.75rem;
      block-size: 1.75rem;
      fill: none;
      stroke: var(--ms-color-primary);
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .feature__title {
      margin: var(--ms-space-3) 0 var(--ms-space-2);
      font-size: var(--ms-text-lg);
    }

    .feature p {
      margin: 0;
      font-size: var(--ms-text-sm);
      color: var(--ms-color-text-muted);
    }

    .demo {
      padding: var(--ms-space-8) var(--ms-space-6);
      border: 1px solid var(--ms-color-border);
      border-radius: var(--ms-radius-lg);
    }
  `,
})
export default class Home {}
