import { DOCUMENT, Component, effect, inject, signal } from '@angular/core';
import { MsButton } from 'maestral/button';

type Theme = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'maestral-docs-theme';

/** Lets visitors force light or dark mode, or follow the system setting. */
@Component({
  selector: 'docs-theme-toggle',
  imports: [MsButton],
  template: `
    <div class="toggle" role="group" aria-label="Color theme">
      @for (option of options; track option.value) {
        <button
          msButton
          type="button"
          variant="ghost"
          size="sm"
          class="toggle__button"
          [attr.aria-label]="option.label"
          [attr.title]="option.label"
          [attr.aria-pressed]="theme() === option.value"
          (click)="theme.set(option.value)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            @switch (option.value) {
              @case ('system') {
                <rect x="3" y="4" width="18" height="12" rx="2" />
                <path d="M8 20h8M12 16v4" />
              }
              @case ('light') {
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              }
              @case ('dark') {
                <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
              }
            }
          </svg>
        </button>
      }
    </div>
  `,
  styles: `
    .toggle {
      display: flex;
      gap: 2px;
      padding: 2px;
      border: 1px solid var(--ms-color-border);
      border-radius: var(--ms-radius-md);
    }

    .toggle__button {
      padding-inline: var(--ms-space-2);
    }

    svg {
      inline-size: 1.125rem;
      block-size: 1.125rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class ThemeToggle {
  protected readonly options: { value: Theme; label: string }[] = [
    { value: 'system', label: 'System theme' },
    { value: 'light', label: 'Light theme' },
    { value: 'dark', label: 'Dark theme' },
  ];

  protected readonly theme = signal<Theme>(readStoredTheme());

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    effect(() => {
      const theme = this.theme();
      if (theme === 'system') {
        root.removeAttribute('data-ms-theme');
      } else {
        root.setAttribute('data-ms-theme', theme);
      }
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch {
        // Storage can be unavailable (private mode or prerendering).
      }
    });
  }
}

function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}
