const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ESCAPES[character]!);
}

function safeHref(raw: string): string | null {
  const href = raw.trim();
  if (!href || href.startsWith("//") || /[\\\u0000-\u001f]/.test(href)) return null;
  if (href.startsWith("/")) return href;
  if (/^(https?:\/\/|mailto:)/i.test(href)) return href;
  return null;
}

function emphasis(value: string): string {
  return value
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
}

function inline(value: string): string {
  const links: string[] = [];

  // Pull links out before escaping so their href is escaped exactly once.
  const tokenised = value.replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (match, label: string, href: string) => {
      const safe = safeHref(href);
      if (!safe) return match;
      links.push(
        `<a href="${escapeHtml(safe)}" rel="noopener noreferrer">${emphasis(
          escapeHtml(label),
        )}</a>`,
      );
      return `\u0000${links.length - 1}\u0000`;
    },
  );

  return emphasis(escapeHtml(tokenised)).replace(
    /\u0000(\d+)\u0000/g,
    (_match, index: string) => links[Number(index)] ?? "",
  );
}

/**
 * Renders the small Markdown subset used by portfolio and blog content.
 * Everything is escaped first, so raw HTML in stored content stays text.
 */
export function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let list: string[] = [];
  let paragraph: string[] = [];
  let quote: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p>${inline(paragraph.join(" "))}</p>`);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      html.push(`<ul>${list.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`);
      list = [];
    }
  };
  const flushQuote = () => {
    if (quote.length) {
      html.push(`<blockquote><p>${inline(quote.join(" "))}</p></blockquote>`);
      quote = [];
    }
  };
  const flushAll = () => {
    flushParagraph();
    flushList();
    flushQuote();
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (!line.trim()) {
      flushAll();
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      flushAll();
      const level = heading[1]!.length;
      html.push(`<h${level}>${inline(heading[2]!)}</h${level}>`);
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      flushAll();
      html.push("<hr />");
      continue;
    }

    const quoteLine = /^>\s?(.*)$/.exec(line);
    if (quoteLine) {
      flushParagraph();
      flushList();
      quote.push(quoteLine[1]!);
      continue;
    }

    const listLine = /^[-*]\s+(.*)$/.exec(line);
    if (listLine) {
      flushParagraph();
      flushQuote();
      list.push(listLine[1]!);
      continue;
    }

    flushList();
    flushQuote();
    paragraph.push(line.trim());
  }

  flushAll();
  return html.join("\n");
}
