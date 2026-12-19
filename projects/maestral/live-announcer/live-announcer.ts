import { DOCUMENT, Injectable, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** How urgently a screen reader reads the message. */
export type MsPoliteness = 'polite' | 'assertive';

/**
 * Tells screen reader users about something that happened without moving
 * focus, such as "Saving…" or "Message sent".
 *
 * It keeps one hidden live region per politeness at the end of `<body>`. A
 * live region must exist before its text changes, or screen readers miss the
 * first message, so the regions are created on first use and then reused.
 *
 * ```ts
 * inject(MsLiveAnnouncer).announce('Message sent');
 * ```
 */
@Injectable({ providedIn: 'root' })
export class MsLiveAnnouncer implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly regions = new Map<MsPoliteness, HTMLElement>();
  private timer: ReturnType<typeof setTimeout> | undefined;

  /**
   * Announces `message`. Use `assertive` only for something the user must
   * hear right away, such as an error; it interrupts what is being read.
   */
  announce(message: string, politeness: MsPoliteness = 'polite'): void {
    if (!this.browser) {
      return;
    }
    const region = this.region(politeness);
    // Clear first, then set the text on the next task: screen readers only
    // announce changes, so the same message twice would otherwise be silent.
    region.textContent = '';
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (region.textContent = message), 100);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    for (const region of this.regions.values()) {
      region.remove();
    }
    this.regions.clear();
  }

  private region(politeness: MsPoliteness): HTMLElement {
    let region = this.regions.get(politeness);
    if (!region) {
      region = this.document.createElement('div');
      region.className = 'ms-visually-hidden';
      region.setAttribute('aria-live', politeness);
      region.setAttribute('aria-atomic', 'true');
      region.dataset['msLiveAnnouncer'] = politeness;
      this.document.body.appendChild(region);
      this.regions.set(politeness, region);
    }
    return region;
  }
}
