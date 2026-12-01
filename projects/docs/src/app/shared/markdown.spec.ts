import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
  it('renders headings, paragraphs and lists with wrapped lines', () => {
    const html = renderMarkdown(
      ['## [0.3.0] - 2026-11-26', '', 'First line', 'continues here.', '', '- **Dialog** on the', '  native element.', '- Second item'].join('\n'),
    );
    expect(html).toContain('<h2>[0.3.0] - 2026-11-26</h2>');
    expect(html).toContain('<p>First line continues here.</p>');
    expect(html).toContain('<li><strong>Dialog</strong> on the native element.</li>');
    expect(html).toContain('<li>Second item</li>');
  });

  it('turns reference links into links and drops their definitions', () => {
    const html = renderMarkdown(
      ['## [0.3.0] - 2026-11-26', '', '[0.3.0]: https://github.com/x/y/compare/v0.2.1...v0.3.0'].join('\n'),
    );
    expect(html).toBe('<h2><a href="https://github.com/x/y/compare/v0.2.1...v0.3.0">0.3.0</a> - 2026-11-26</h2>');
  });

  it('points relative links at the repository', () => {
    const html = renderMarkdown('See [ADR-0021](docs/decisions/0021-dialog.md).');
    expect(html).toContain(
      '<a href="https://github.com/AnamariaMarjanovic/maestral/blob/main/docs/decisions/0021-dialog.md">ADR-0021</a>',
    );
  });

  it('escapes HTML and keeps code spans literal', () => {
    const html = renderMarkdown('Use `<ms-field>` and `**not bold**` but <script>alert(1)</script>');
    expect(html).toContain('<code>&lt;ms-field&gt;</code>');
    expect(html).toContain('<code>**not bold**</code>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });

  it('drops links with unsafe schemes', () => {
    expect(renderMarkdown('[click](javascript:alert(1))')).not.toContain('href');
  });
});
