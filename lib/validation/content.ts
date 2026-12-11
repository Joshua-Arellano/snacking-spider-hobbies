import { z } from "zod";
import { isAllowedImageSource } from "@/lib/image-source";
import {
  formString,
  optionalFormString,
  splitTags,
} from "@/lib/validation/fields";

const id = optionalFormString(z.string().uuid());
const slug = formString(
  z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens."),
);
const imageUrl = optionalFormString(
  z.string().min(1).refine(isAllowedImageSource, "Use a /path, a Supabase Storage URL, or a Shopify CDN URL."),
);
const tags = optionalFormString(z.string().max(500)).transform(splitTags);

export const galleryItemSchema = z.object({
  id,
  title: formString(z.string().min(1).max(160)),
  imageUrl: formString(
    z.string().min(1).refine(isAllowedImageSource, "Use a /path, a Supabase Storage URL, or a Shopify CDN URL."),
  ),
  description: optionalFormString(z.string().max(1000)),
  tags,
  sortOrder: z.coerce.number().int().min(0).max(10_000).default(0),
  published: z.boolean(),
});

export const portfolioProjectSchema = z.object({
  id,
  slug,
  title: formString(z.string().min(1).max(160)),
  summary: formString(z.string().min(1).max(400)),
  body: formString(z.string().min(1).max(50_000)),
  coverImage: imageUrl,
  tags,
  published: z.boolean(),
});

export const postSchema = z.object({
  id,
  slug,
  title: formString(z.string().min(1).max(160)),
  body: formString(z.string().min(1).max(50_000)),
  coverImage: imageUrl,
  published: z.boolean(),
});

export const faqSchema = z.object({
  id,
  question: formString(z.string().min(1).max(300)),
  answer: formString(z.string().min(1).max(3000)),
  sortOrder: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const testimonialSchema = z.object({
  id,
  author: formString(z.string().min(1).max(120)),
  quote: formString(z.string().min(1).max(1200)),
  avatarUrl: imageUrl,
  published: z.boolean(),
});

function parseSocials(value: string | undefined): Record<string, string> {
  if (!value) return {};
  const socials: Record<string, string> = {};
  for (const line of value.split("\n")) {
    const [key, ...rest] = line.split(":");
    const name = key?.trim().toLowerCase();
    const url = rest.join(":").trim();
    if (name && url) socials[name] = url;
  }
  return socials;
}

export const siteSettingsSchema = z.object({
  title: formString(z.string().min(1).max(120)),
  tagline: formString(z.string().min(1).max(300)),
  donationNote: optionalFormString(z.string().max(600)),
  contactEmail: formString(z.string().email().max(254)),
  socials: optionalFormString(z.string().max(2000)).transform(parseSocials),
});
