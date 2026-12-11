/**
 * Hosts that content images may come from. Shared by the admin validation,
 * next/image remotePatterns and the CSP so the three cannot drift apart.
 */
export const imageRemotePatterns = [
  { protocol: "https" as const, hostname: "cdn.shopify.com" },
  { protocol: "https" as const, hostname: "*.supabase.co" },
];

export const imageCspHosts = [
  "https://cdn.shopify.com",
  "https://*.supabase.co",
];

/** A local /path, or an https URL on a configured image host. */
export function isAllowedImageSource(value: string): boolean {
  if (!value || value.startsWith("//")) return false;
  if (value.startsWith("/")) return true;

  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    return (
      url.hostname === "cdn.shopify.com" ||
      url.hostname.endsWith(".supabase.co")
    );
  } catch {
    return false;
  }
}
