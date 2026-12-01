/**
 * A small Markdown renderer for the project's own CHANGELOG.md: headings,
 * paragraphs, bullet lists with wrapped lines, bold, inline code, inline and
 * reference links. Text is escaped before any markup is added, and only
 * http(s) and relative links are kept.
 */

const REPOSITORY = 'https://github.com/AnamariaMarjanovic/maestral/blob/main/';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveHref(href: string): string | null {
  if (/^https?:\/\//.test(href)) {
    return href;
  }
  if (/^[\w./-]+(#[\w-]+)?$/.test(href)) {
    // Paths in the changelog are relative to the repository root
    return REPOSITORY + href.replace(/^\.\//, '');
  }
  return null;
}

function inline(text: string, references: Map<string, string>): string {
  // Code spans first, so their content is not formatted further
  const codes: string[] = [];
  let html = escapeHtml(text).replace(/`([^`]+)`/g, (_, code: string) => {
    codes.push(`<code>${code}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label: string, href: string) => {
    const url = resolveHref(href.replace(/&amp;/g, '&'));
    return url ? `<a href="${escapeHtml(url)}">${label}</a>` : label;
  });
  // Reference links such as [0.3.0], defined at the end of the file
  html = html.replace(/\[([^\]]+)\](?!\()/g, (match, label: string) => {
    const url = references.get(label);
    return url ? `<a href="${escapeHtml(url)}">${label}</a>` : match;
  });
  return html.replace(/\u0000(\d+)\u0000/g, (_, index: string) => codes[Number(index)]);
}

export function renderMarkdown(markdown: string): string {
  const references = new Map<string, string>();
  const body: string[] = [];
  for (const line of markdown.split('\n')) {
    const reference = /^\[([^\]]+)\]:\s*(\S+)\s*$/.exec(line);
    if (reference) {
      const url = resolveHref(reference[2]);
      if (url) {
        references.set(reference[1], url);
      }
    } else {
      body.push(line);
    }
  }

  const html: string[] = [];
  let paragraph: string[] = [];
  let item: string[] | null = null;
  let inList = false;

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p>${inline(paragraph.join(' '), references)}</p>`);
      paragraph = [];
    }
  };
  const flushItem = () => {
    if (item) {
      html.push(`<li>${inline(item.join(' '), references)}</li>`);
      item = null;
    }
  };
  const closeList = () => {
    flushItem();
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  };

  for (const raw of body) {
    const line = raw.trimEnd();
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    const bullet = /^[-*]\s+(.*)$/.exec(line);

    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      html.push(`<h${level}>${inline(heading[2], references)}</h${level}>`);
    } else if (bullet) {
      flushParagraph();
      flushItem();
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      item = [bullet[1]];
    } else if (line.trim() === '') {
      flushParagraph();
      flushItem();
    } else if (item && /^\s+/.test(raw)) {
      item.push(line.trim());
    } else {
      closeList();
      paragraph.push(line.trim());
    }
  }
  flushParagraph();
  closeList();
  return html.join('\n');
}
