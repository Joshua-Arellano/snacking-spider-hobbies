import { describe, expect, it } from "vitest";
import { isAllowedImageSource } from "@/lib/image-source";
import { commissionSchema } from "@/lib/validation/commission";
import { newsletterSchema } from "@/lib/validation/newsletter";
import { galleryItemSchema } from "@/lib/validation/content";

const validCommission = {
  name: "Mara",
  email: "Mara@Example.com",
  itemType: "Amigurumi",
  characterOrDesign: "A round frog",
  colors: "green",
  size: "20cm",
  yarnPreference: "cotton",
  budget: "$50",
  deadline: "March",
  description: "A round frog in a tiny raincoat, please.",
  company: "",
  turnstileToken: "",
};

describe("commissionSchema", () => {
  it("accepts a complete request and lowercases the email", () => {
    const result = commissionSchema.safeParse(validCommission);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("mara@example.com");
      expect(result.data.company).toBeUndefined();
    }
  });

  it("rejects a short description", () => {
    const result = commissionSchema.safeParse({
      ...validCommission,
      description: "too short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a honeypot value only after parsing", () => {
    const result = commissionSchema.safeParse({
      ...validCommission,
      company: "spam",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.company).toBe("spam");
  });
});

describe("newsletterSchema", () => {
  it("requires a valid email", () => {
    expect(newsletterSchema.safeParse({ email: "nope" }).success).toBe(false);
    expect(
      newsletterSchema.safeParse({ email: "a@b.co" }).success,
    ).toBe(true);
  });
});

describe("galleryItemSchema", () => {
  it("splits comma separated tags", () => {
    const result = galleryItemSchema.safeParse({
      title: "Pumpkin",
      imageUrl: "/placeholders/square.svg",
      tags: "Autumn, Amigurumi",
      sortOrder: "2",
      published: true,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tags).toEqual(["Autumn", "Amigurumi"]);
      expect(result.data.sortOrder).toBe(2);
    }
  });

  it("rejects non-https remote images", () => {
    const result = galleryItemSchema.safeParse({
      title: "Pumpkin",
      imageUrl: "http://example.com/x.png",
      published: false,
    });
    expect(result.success).toBe(false);
  });
});

describe("isAllowedImageSource", () => {
  it("allows local paths, Supabase Storage and the Shopify CDN", () => {
    expect(isAllowedImageSource("/demo/pumpkin.jpg")).toBe(true);
    expect(
      isAllowedImageSource("https://abc.supabase.co/storage/v1/object/sign/x.jpg"),
    ).toBe(true);
    expect(isAllowedImageSource("https://cdn.shopify.com/s/files/x.jpg")).toBe(
      true,
    );
  });

  it("rejects protocol-relative and unconfigured hosts", () => {
    expect(isAllowedImageSource("//evil.test/x.jpg")).toBe(false);
    expect(isAllowedImageSource("https://imgur.com/x.jpg")).toBe(false);
    expect(isAllowedImageSource("http://cdn.shopify.com/x.jpg")).toBe(false);
  });
});
