import { shopifyEnv } from "@/lib/env";

const API_VERSION = "2026-07";

type GraphQLResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

export async function storefrontFetch<T>(
  query: string,
  variables: Record<string, unknown> = {},
  options: { cache?: RequestCache } = {},
): Promise<T> {
  if (!shopifyEnv.storeDomain || !shopifyEnv.storefrontToken) {
    throw new Error("Shopify Storefront API is not configured.");
  }

  const response = await fetch(
    `https://${shopifyEnv.storeDomain}/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": shopifyEnv.storefrontToken,
      },
      body: JSON.stringify({ query, variables }),
      ...(options.cache
        ? { cache: options.cache }
        : { next: { revalidate: 300 } }),
    },
  );

  if (!response.ok) {
    throw new Error(`Shopify Storefront API returned ${response.status}.`);
  }

  const payload = (await response.json()) as GraphQLResponse<T>;
  if (payload.errors?.length) {
    throw new Error(payload.errors[0]!.message);
  }
  if (!payload.data) throw new Error("Shopify returned no data.");

  return payload.data;
}
