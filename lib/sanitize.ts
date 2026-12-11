import "server-only";
import sanitizeHtml from "sanitize-html";

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr", "strong", "em", "b", "i", "u", "s",
    "ul", "ol", "li", "h2", "h3", "h4", "blockquote", "code", "pre",
    "a", "img", "figure", "figcaption", "table", "thead", "tbody",
    "tr", "th", "td", "span", "div",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "srcset", "alt", "title", "width", "height", "loading"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
  enforceHtmlBoundary: true,
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: {
        ...attribs,
        rel: "noopener noreferrer",
        target: "_blank",
      },
    }),
  },
};

/** Sanitises HTML authored in Shopify before rendering it on the public site. */
export function safeShopifyHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS);
}
