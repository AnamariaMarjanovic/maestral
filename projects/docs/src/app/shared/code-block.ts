import { Component, input } from '@angular/core';
import { CopyButton } from './copy-button';

/** A block of code with a copy button. */
@Component({
  selector: 'docs-code',
  imports: [CopyButton],
  template: `
    <div class="code">
      <pre><code>{{ code() }}</code></pre>
      <docs-copy-button class="code__copy" [text]="code()" />
    </div>
  `,
  styles: `
    .code {
      position: relative;
    }

    .code pre {
      padding-inline-end: 6rem;
    }

    .code__copy {
      position: absolute;
      inset-block-start: var(--ms-space-2);
      inset-inline-end: var(--ms-space-2);
    }
  `,
})
export class CodeBlock {
  readonly code = input.required<string>();
}
