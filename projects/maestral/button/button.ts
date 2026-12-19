import {
  DestroyRef,
  Directive,
  ElementRef,
  booleanAttribute,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { MsLiveAnnouncer } from 'maestral/live-announcer';

export type MsButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type MsButtonSize = 'sm' | 'md' | 'lg';

/**
 * Styles a native `<button>` or `<a>` as a Maestral button.
 *
 * Set `loading` while the action it started is running. The button then
 * keeps its width and focus, shows a spinner, ignores further clicks (so a
 * form is not sent twice) and tells screen reader users `loadingLabel`.
 * It uses `aria-disabled` rather than `disabled`, because a disabled button
 * drops keyboard focus to the page.
 */
@Directive({
  selector: 'button[msButton], a[msButton]',
  host: {
    class: 'ms-button',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-loading]': 'loading() ? "" : null',
    '[attr.aria-disabled]': 'loading() ? "true" : null',
  },
})
export class MsButton {
  readonly variant = input<MsButtonVariant>('primary');
  readonly size = input<MsButtonSize>('md');
  /** Shows a spinner and blocks activation while an action runs. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Announced to screen readers when loading starts, such as "Saving…". */
  readonly loadingLabel = input('Loading…');

  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly announcer = inject(MsLiveAnnouncer);

  constructor() {
    // A capture listener on the element itself runs before every click
    // handler on it, including (click) bindings and form submission.
    const block = (event: Event) => {
      if (this.loading()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    this.element.addEventListener('click', block, { capture: true });
    inject(DestroyRef).onDestroy(() =>
      this.element.removeEventListener('click', block, { capture: true }),
    );

    let wasLoading = false;
    effect(() => {
      const loading = this.loading();
      if (loading && !wasLoading) {
        this.announcer.announce(untracked(this.loadingLabel));
      }
      wasLoading = loading;
    });
  }
}
