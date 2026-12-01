import { Component } from '@angular/core';
import changelog from '../../../../../CHANGELOG.md';
import { renderMarkdown } from '../shared/markdown';

/** The project's CHANGELOG.md, rendered at build time from the repository. */
@Component({
  selector: 'docs-changelog-page',
  template: `
    <h1>Changelog</h1>
    <p class="lead">
      Every release, what changed and why. Larger decisions link to their design records.
    </p>
    <div class="changelog" [innerHTML]="html"></div>
  `,
})
export default class ChangelogPage {
  // Start at the first released version: the page has its own title and
  // intro, and unreleased changes are not available to install yet.
  protected readonly html = renderMarkdown(changelog.slice(changelog.search(/^## \[\d/m)));
}
