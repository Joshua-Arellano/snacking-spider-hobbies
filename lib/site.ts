export const site = {
  name: "Snacking Spider Hobbies",
  shortName: "The Snacking Spider",
  description:
    "Handmade crochet, amigurumi and one-off commissions from a one-person studio.",
  contactEmail: "hello@snackingspider.com",
} as const;

export const productCategories = ["Amigurumi"] as const;

/** Shop filters match either the product type or a tag. */
export const shopCategories = [
  "Amigurumi",
  "Sets",
  "Made to order",
  "Studio mascot",
] as const;

export type ProductCategory = (typeof productCategories)[number];
