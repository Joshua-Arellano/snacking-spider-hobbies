import "server-only";

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function origin(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return value.replace(/\/+$/, "");
}

export const siteUrl = origin(process.env.NEXT_PUBLIC_SITE_URL);

export const shopifyEnv = {
  storeDomain: optional(process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN),
  storefrontToken: optional(process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN),
  adminToken: optional(process.env.SHOPIFY_ADMIN_TOKEN),
  donationProductHandle:
    optional(process.env.SHOPIFY_DONATION_PRODUCT_HANDLE) ?? "donation",
  depositVariantId: optional(process.env.SHOPIFY_DEPOSIT_VARIANT_ID),
} as const;

export const supabaseEnv = {
  url: origin(process.env.NEXT_PUBLIC_SUPABASE_URL),
  anonKey: optional(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  serviceRoleKey: optional(process.env.SUPABASE_SERVICE_ROLE_KEY),
  storageBucket: optional(process.env.SUPABASE_STORAGE_BUCKET) ?? "commission-files",
} as const;

export const emailEnv = {
  apiKey: optional(process.env.RESEND_API_KEY),
  from: optional(process.env.EMAIL_FROM),
  owner: optional(process.env.EMAIL_OWNER),
} as const;

export const turnstileEnv = {
  siteKey: optional(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
  secretKey: optional(process.env.TURNSTILE_SECRET_KEY),
} as const;

export const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export const isShopifyStorefrontConfigured = Boolean(
  shopifyEnv.storeDomain && shopifyEnv.storefrontToken,
);

export const isShopifyAdminConfigured = Boolean(
  shopifyEnv.storeDomain && shopifyEnv.adminToken,
);

export const isSupabaseConfigured = Boolean(
  supabaseEnv.url && supabaseEnv.anonKey,
);

export const isSupabaseAdminConfigured = Boolean(
  supabaseEnv.url && supabaseEnv.serviceRoleKey,
);

export const isEmailConfigured = Boolean(emailEnv.apiKey && emailEnv.from);