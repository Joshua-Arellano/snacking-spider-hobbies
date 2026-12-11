import { describe, expect, it, vi } from "vitest";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { absoluteUrl, formatDate, formatMoney, safeJsonLd } from "@/lib/utils";

describe("rateLimit", () => {
  it("allows up to the limit and then blocks", () => {
    const key = `test-${Math.random()}`;
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    const blocked = rateLimit(key, 2, 60_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
  });

  it("prefers platform IP headers over a spoofable forwarded chain", () => {
    const request = new Request("http://x", {
      headers: {
        "x-vercel-forwarded-for": "203.0.113.7, 10.0.0.1",
        "x-forwarded-for": "1.2.3.4",
      },
    });
    expect(getClientIp(request)).toBe("203.0.113.7");
  });
});

describe("format helpers", () => {
  it("formats money and dates", () => {
    expect(formatMoney("38", "USD")).toBe("$38.00");
    expect(formatDate("2026-09-06T10:00:00Z")).toBe("September 6, 2026");
    expect(formatDate(null)).toBe("");
  });

  it("escapes script tags in JSON-LD", () => {
    expect(safeJsonLd({ title: "</script><script>alert(1)</script>" })).not.toContain(
      "</script>",
    );
  });

  it("falls back when the site URL is blank", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "   ");
    vi.stubEnv("VERCEL_URL", "");
    expect(absoluteUrl("/shop")).toBe("http://localhost:3000/shop");
    vi.unstubAllEnvs();
  });
});
