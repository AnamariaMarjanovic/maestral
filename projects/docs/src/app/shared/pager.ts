import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { NAV_ITEMS, pathOf } from './nav';

/** Links to the previous and next page, in menu order. */
@Component({
  selector: 'docs-pager',
  imports: [RouterLink],
  template: `
    @if (previous() || next()) {
      <nav class="pager" aria-label="Previous and next page">
        @if (previous(); as page) {
          <a class="pager__link" [routerLink]="page.path" rel="prev">
            <span class="pager__label">Previous</span>
            <span class="pager__title">{{ page.label }}</span>
          </a>
        }
        @if (next(); as page) {
          <a class="pager__link pager__link--next" [routerLink]="page.path" rel="next">
            <span class="pager__label">Next</span>
            <span class="pager__title">{{ page.label }}</span>
          </a>
        }
      </nav>
    }
  `,
  styles: `
    .pager {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ms-space-4);
      margin-block-start: var(--ms-space-8);
      padding-block-start: var(--ms-space-6);
      border-block-start: 1px solid var(--ms-color-border);
    }

    .pager__link {
      display: grid;
      gap: var(--ms-space-1);
      padding: var(--ms-space-3) var(--ms-space-4);
      color: var(--ms-color-text);
      text-decoration: none;
      border: 1px solid var(--ms-color-border);
      border-radius: var(--ms-radius-sail);
      border-end-start-radius: var(--ms-radius-tack);
    }

    .pager__link:hover {
      border-color: var(--ms-color-primary);
    }

    .pager__link:focus-visible {
      outline: 2px solid var(--ms-color-focus-ring);
      outline-offset: 2px;
    }

    .pager__link--next {
      grid-column: 2;
      text-align: end;
    }

    .pager__label {
      font-size: var(--ms-text-sm);
      color: var(--ms-color-text-muted);
    }

    .pager__title {
      font-weight: 600;
      color: var(--ms-color-primary);
    }
  `,
})
export class Pager {
  private readonly router = inject(Router);

  private readonly path = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => pathOf(event.urlAfterRedirects)),
    ),
    { initialValue: pathOf(this.router.url) },
  );

  private readonly index = computed(() =>
    NAV_ITEMS.findIndex((item) => item.path === this.path()),
  );

  protected readonly previous = computed(() => {
    const index = this.index();
    return index > 0 ? NAV_ITEMS[index - 1] : null;
  });

  protected readonly next = computed(() => {
    const index = this.index();
    return index >= 0 && index < NAV_ITEMS.length - 1 ? NAV_ITEMS[index + 1] : null;
  });
}
