import { z } from "zod";

/** Reads a string from FormData, trimming it and turning non-strings into undefined. */
export function formString(schema: z.ZodString) {
  return z.preprocess(
    (value) => (typeof value === "string" ? value.trim() : undefined),
    schema,
  );
}

/** Like formString, but empty values are treated as absent. */
export function optionalFormString(schema: z.ZodString) {
  return z.preprocess((value) => {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    return trimmed ? trimmed : undefined;
  }, schema.optional());
}

export function splitTags(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}
