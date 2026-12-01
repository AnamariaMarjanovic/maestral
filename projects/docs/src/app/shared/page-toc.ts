import {
  DOCUMENT,
  Component,
  DestroyRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { pathOf } from './nav';

interface TocEntry {
  readonly id: string;
  readonly text: string;
}

/**
 * "On this page": links to the current page's section headings, with the
 * section in view highlighted. Built from the rendered page, so pages need no
 * extra markup; headings without an id get one from their text.
 */
@Component({
  selector: 'docs-page-toc',
  imports: [RouterLink],
  template: `
    @if (entries().length > 1) {
      <nav class="toc" aria-labelledby="toc-title">
        <p class="toc__title" id="toc-title">On this page</p>
        <ul class="toc__list">
          @for (entry of entries(); track entry.id) {
            <li>
              <a
                class="toc__link"
                [class.toc__link--active]="active() === entry.id"
                [attr.aria-current]="active() === entry.id ? 'location' : null"
                [routerLink]="[]"
                [fragment]="entry.id"
                (click)="focusHeading(entry.id)"
                >{{ entry.text }}</a
              >
            </li>
          }
        </ul>
      </nav>
    }
  `,
  styles: `
    .toc {
      font-size: var(--ms-text-sm);
    }

    .toc__title {
      margin: 0 0 var(--ms-space-2);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--ms-color-text-muted);
    }

    .toc__list {
      display: grid;
      gap: 2px;
      margin: 0;
      padding: 0;
      list-style: none;
      border-inline-start: 1px solid var(--ms-color-border);
    }

    .toc__link {
      display: block;
      margin-inline-start: -1px;
      padding: var(--ms-space-1) var(--ms-space-3);
      color: var(--ms-color-text-muted);
      text-decoration: none;
      border-inline-start: 2px solid transparent;
    }

    .toc__link:hover {
      color: var(--ms-color-text);
    }

    .toc__link:focus-visible {
      outline: 2px solid var(--ms-color-focus-ring);
      outline-offset: -2px;
    }

    /* Section in view: border and weight, not color alone */
    .toc__link--active {
      font-weight: 600;
      color: var(--ms-color-primary);
      border-inline-start-color: var(--ms-color-primary);
    }
  `,
})
export class PageToc {
  protected readonly entries = signal<readonly TocEntry[]>([]);
  protected readonly active = signal<string | null>(null);

  private readonly document = inject(DOCUMENT);
  private observer: IntersectionObserver | null = null;
  private lastPath: string | null = null;

  constructor() {
    // Built from the rendered page in the browser only. During prerendering
    // the list stays empty, so hydration finds the same markup it expects.
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const router = inject(Router);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => this.scan());
    router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe((event) => {
        const path = pathOf(event.urlAfterRedirects);
        if (path !== this.lastPath) {
          // Wait for the lazily loaded page to render
          setTimeout(() => this.scan());
        }
      });
    destroyRef.onDestroy(() => this.observer?.disconnect());
  }

  protected focusHeading(id: string): void {
    setTimeout(() => {
      const heading = this.document.getElementById(id);
      heading?.setAttribute('tabindex', '-1');
      heading?.focus({ preventScroll: true });
    });
  }

  private scan(): void {
    this.lastPath = pathOf(this.document.location.pathname);
    this.observer?.disconnect();

    const headings = Array.from(
      this.document.querySelectorAll<HTMLElement>('main h2:not([class])'),
    ).filter((heading) => !heading.closest('dialog, docs-example, .preview'));

    const used = new Set<string>();
    const entries = headings.map((heading) => {
      const text = heading.textContent?.trim() ?? '';
      if (!heading.id) {
        heading.id = uniqueSlug(text, used);
      }
      used.add(heading.id);
      return { id: heading.id, text };
    });
    this.entries.set(entries);
    this.active.set(entries[0]?.id ?? null);

    if (typeof IntersectionObserver === 'undefined' || entries.length < 2) {
      return;
    }
    // A heading becomes active once it crosses the upper part of the screen
    this.observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (record.isIntersecting) {
            this.active.set(record.target.id);
          }
        }
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    headings.forEach((heading) => this.observer!.observe(heading));
  }
}

function uniqueSlug(text: string, used: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'section';
  // Version headings start with a digit; a letter first keeps ids readable
  const start = /^\d/.test(base) ? `v${base}` : base;
  let slug = start;
  for (let i = 2; used.has(slug); i++) {
    slug = `${start}-${i}`;
  }
  return slug;
}
