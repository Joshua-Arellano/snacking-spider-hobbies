import { describe, expect, it } from "vitest";
import { renderMarkdown } from "@/lib/markdown";

describe("renderMarkdown", () => {
  it("renders headings, lists and paragraphs", () => {
    const html = renderMarkdown("# Title\n\n- one\n- two\n\nA paragraph.");
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(html).toContain("<p>A paragraph.</p>");
  });

  it("escapes raw HTML instead of rendering it", () => {
    const html = renderMarkdown('<script>alert("x")</script>');
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("drops unsafe link protocols", () => {
    const html = renderMarkdown("[click](javascript:alert(1))");
    expect(html).not.toContain("href=");
    expect(html).toContain("click");
  });

  it("keeps safe links and bold text", () => {
    const html = renderMarkdown("**hi** [site](https://example.com)");
    expect(html).toContain("<strong>hi</strong>");
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("escapes a link query string exactly once", () => {
    const html = renderMarkdown("[q](https://x.test/?a=1&b=2)");
    expect(html).toContain('href="https://x.test/?a=1&amp;b=2"');
    expect(html).not.toContain("&amp;amp;");
  });

  it("rejects protocol-relative links", () => {
    const html = renderMarkdown("[x](//evil.test/path)");
    expect(html).not.toContain("href=");
  });
});
