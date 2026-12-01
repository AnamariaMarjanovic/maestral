import { Component, DestroyRef, ElementRef, PLATFORM_ID, inject, signal, viewChild } from '@angular/core';
import { ViewportScroller, isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { MAESTRAL_VERSION } from 'maestral';
import { MsButton } from 'maestral/button';
import { MsDialog, MsDialogTitle } from 'maestral/dialog';
import { filter } from 'rxjs';
import { pathOf } from './shared/nav';
import { PageToc } from './shared/page-toc';
import { Pager } from './shared/pager';
import { SiteNav } from './shared/site-nav';
import { ThemeToggle } from './shared/theme-toggle';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    MsButton,
    MsDialog,
    MsDialogTitle,
    PageToc,
    Pager,
    SiteNav,
    ThemeToggle,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly version = MAESTRAL_VERSION;
  protected readonly menuOpen = signal(false);

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    // Jumps to a section ("On this page") land below the sticky header
    inject(ViewportScroller).setOffset([0, 80]);
    // After client-side navigation to another page, move focus to the new
    // page's heading, as a full page load would. Jumps within a page (the
    // "On this page" links) keep focus where they put it.
    let lastPath: string | null = null;
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((event) => {
        const path = pathOf(event.urlAfterRedirects);
        const firstNavigation = lastPath === null;
        const samePage = path === lastPath;
        lastPath = path;
        if (firstNavigation || samePage) {
          return;
        }
        setTimeout(() => {
          const heading = this.main().nativeElement.querySelector<HTMLElement>('h1');
          heading?.setAttribute('tabindex', '-1');
          heading?.focus();
        });
      });
  }

  /**
   * The skip link handles its own jump: with <base href="/">, a plain "#main"
   * would resolve to the home page instead of the current one.
   */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    const main = this.main().nativeElement;
    main.focus();
    main.scrollIntoView();
  }
}
