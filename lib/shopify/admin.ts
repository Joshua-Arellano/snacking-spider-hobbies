import "server-only";
import { shopifyEnv } from "@/lib/env";

const API_VERSION = "2026-07";

function storeHandle(): string {
  return (shopifyEnv.storeDomain ?? "").replace(/\.myshopify\.com$/, "");
}

export function shopifyAdminUrl(section = ""): string {
  const base = `https://admin.shopify.com/store/${storeHandle()}`;
  const path = section.replace(/^\/+/, "");
  return path ? `${base}/${path}` : base;
}

export function adminOrderDeepLink(orderId: string): string {
  const numeric = orderId.split("/").filter(Boolean).pop() ?? orderId;
  return shopifyAdminUrl(`orders/${numeric}`);
}

type GraphQLResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

export async function adminFetch<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  if (!shopifyEnv.storeDomain || !shopifyEnv.adminToken) {
    throw new Error("Shopify Admin API is not configured.");
  }

  const response = await fetch(
    `https://${shopifyEnv.storeDomain}/admin/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": shopifyEnv.adminToken,
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Shopify Admin API returned ${response.status}.`);
  }

  const payload = (await response.json()) as GraphQLResponse<T>;
  if (payload.errors?.length) {
    throw new Error(payload.errors[0]!.message);
  }
  if (!payload.data) throw new Error("Shopify returned no data.");

  return payload.data;
}
