import { Component, input, signal } from '@angular/core';
import { MsButton } from 'maestral/button';

/** Copies a piece of text and announces it to screen readers. */
@Component({
  selector: 'docs-copy-button',
  imports: [MsButton],
  template: `
    <button msButton type="button" variant="ghost" size="sm" (click)="copy()">
      {{ copied() ? 'Copied' : 'Copy' }}
    </button>
    <span class="ms-visually-hidden" role="status">{{ copied() ? 'Copied to clipboard' : '' }}</span>
  `,
})
export class CopyButton {
  readonly text = input.required<string>();
  protected readonly copied = signal(false);

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.text());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      // Clipboard can be blocked; the text stays selectable by hand.
    }
  }
}
