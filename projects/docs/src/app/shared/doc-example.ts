import { Component, input } from '@angular/core';
import { CopyButton } from './copy-button';

/** A live example with its source code and a copy button. */
@Component({
  selector: 'docs-example',
  imports: [CopyButton],
  template: `
    <figure class="example">
      <div class="example__preview">
        <ng-content />
      </div>
      <div class="example__code">
        <pre><code>{{ code() }}</code></pre>
        <docs-copy-button class="example__copy" [text]="code()" />
      </div>
    </figure>
  `,
  styles: `
    .example {
      margin: var(--ms-space-4) 0 var(--ms-space-6);
      border: 1px solid var(--ms-color-border);
      border-radius: var(--ms-radius-lg);
      overflow: hidden;
    }

    .example__preview {
      padding: var(--ms-space-8) var(--ms-space-6);
      background: var(--ms-color-bg);
    }

    .example__code {
      position: relative;
      border-block-start: 1px solid var(--ms-color-border);
    }

    .example__code pre {
      margin: 0;
      padding-inline-end: 6rem;
      border: 0;
      border-radius: 0;
    }

    .example__copy {
      position: absolute;
      inset-block-start: var(--ms-space-2);
      inset-inline-end: var(--ms-space-2);
    }
  `,
})
export class DocExample {
  readonly code = input.required<string>();
}
