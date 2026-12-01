import { Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NAV } from './nav';

/** The documentation menu, used in the sidebar and in the mobile menu. */
@Component({
  selector: 'docs-site-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    @for (group of groups; track group.title) {
      <h2 class="site-nav__heading">{{ group.title }}</h2>
      <ul class="site-nav__list">
        @for (item of group.items; track item.path) {
          <li>
            <a
              class="site-nav__link"
              [routerLink]="item.path"
              routerLinkActive="site-nav__link--active"
              [routerLinkActiveOptions]="{ exact: true }"
              ariaCurrentWhenActive="page"
              (click)="navigate.emit()"
              >{{ item.label }}</a
            >
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    .site-nav__heading {
      margin: var(--ms-space-6) 0 var(--ms-space-2);
      padding-inline: var(--ms-space-3);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--ms-color-text-muted);
    }

    .site-nav__heading:first-child {
      margin-top: 0;
    }

    .site-nav__list {
      display: grid;
      gap: 2px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .site-nav__link {
      display: block;
      padding: var(--ms-space-2) var(--ms-space-3);
      font-size: var(--ms-text-sm);
      color: var(--ms-color-text);
      text-decoration: none;
      border-radius: var(--ms-radius-sail);
      border-end-start-radius: var(--ms-radius-tack);
    }

    .site-nav__link:hover {
      background: var(--ms-color-surface);
    }

    .site-nav__link:focus-visible {
      outline: 2px solid var(--ms-color-focus-ring);
      outline-offset: -2px;
    }

    /* Current page: background and weight, not color alone */
    .site-nav__link--active {
      font-weight: 600;
      color: var(--ms-color-primary);
      background: var(--ms-color-primary-subtle);
    }

    .site-nav__link--active:hover {
      background: var(--ms-color-primary-subtle);
    }
  `,
})
export class SiteNav {
  protected readonly groups = NAV;
  /** Emits when a link is chosen, so the mobile menu can close. */
  readonly navigate = output();
}
