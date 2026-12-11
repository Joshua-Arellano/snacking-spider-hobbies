import data from "@/lib/content/mock.json";
import type { Product } from "@/lib/shopify/types";

/** Sample catalogue used whenever Shopify is not configured. */
export const mockProducts = data.products as Product[];
