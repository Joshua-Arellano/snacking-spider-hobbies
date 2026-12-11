import { describe, expect, it } from "vitest";
import { detectImageType } from "@/lib/image-signature";

const bytes = (...values: number[]) => new Uint8Array(values);
const text = (value: string) => new TextEncoder().encode(value);

describe("detectImageType", () => {
  it("recognises JPEG, PNG, GIF, WebP and AVIF headers", () => {
    expect(detectImageType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("image/jpeg");
    expect(
      detectImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)),
    ).toBe("image/png");
    expect(detectImageType(text("GIF89a...."))).toBe("image/gif");
    expect(detectImageType(text("RIFF0000WEBP"))).toBe("image/webp");
    expect(detectImageType(text("0000ftypavif"))).toBe("image/avif");
  });

  it("rejects HTML dressed up as an image", () => {
    expect(detectImageType(text("<html><body>"))).toBeNull();
  });
});
