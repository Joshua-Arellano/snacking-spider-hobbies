import { isShopifyStorefrontConfigured, shopifyEnv } from "@/lib/env";
import { mockProducts } from "@/lib/shopify/mock";
import { storefrontFetch } from "@/lib/shopify/storefront";
import type { Product } from "@/lib/shopify/types";

export type ProductSort = "featured" | "newest" | "price-asc" | "price-desc";

type ProductsOptions = {
  first?: number;
  category?: string;
  sort?: ProductSort;
  search?: string;
};

const PRODUCT_FIELDS = `
  id
  handle
  title
  description
  descriptionHtml
  vendor
  productType
  tags
  availableForSale
  updatedAt
  featuredImage { url altText width height }
  images(first: 10) { nodes { url altText width height } }
  variants(first: 50) {
    nodes {
      id
      title
      availableForSale
      price { amount currencyCode }
      selectedOptions { name value }
    }
  }
  priceRange {
    minVariantPrice { amount currencyCode }
    maxVariantPrice { amount currencyCode }
  }
`;

// Cards only need the first image and a couple of variants; the detail page
// uses the full query above.
const PRODUCT_LIST_FIELDS = PRODUCT_FIELDS.replace(
  "images(first: 10)",
  "images(first: 1)",
).replace("variants(first: 50)", "variants(first: 2)");

type StorefrontProduct = Omit<Product, "images" | "variants"> & {
  images: { nodes: Product["images"] };
  variants: { nodes: Product["variants"] };
};

type ProductsData = { products: { nodes: StorefrontProduct[] } };
type ProductData = { product: StorefrontProduct | null };

function normalise(product: StorefrontProduct): Product {
  return {
    ...product,
    images: product.images.nodes,
    variants: product.variants.nodes,
  };
}

function sortProducts(products: Product[], sort: ProductSort): Product[] {
  if (sort === "featured") return products;

  const sorted = [...products];
  switch (sort) {
    case "newest":
      sorted.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
      break;
    case "price-asc":
      sorted.sort(
        (a, b) =>
          Number(a.priceRange.minVariantPrice.amount) -
          Number(b.priceRange.minVariantPrice.amount),
      );
      break;
    case "price-desc":
      sorted.sort(
        (a, b) =>
          Number(b.priceRange.minVariantPrice.amount) -
          Number(a.priceRange.minVariantPrice.amount),
      );
      break;
  }
  return sorted;
}

function matches(product: Product, options: ProductsOptions): boolean {
  if (product.handle === salesExcludedHandle()) return false;

  if (options.category) {
    const category = options.category.toLowerCase();
    const inType = product.productType.toLowerCase() === category;
    const inTags = product.tags.some((tag) => tag.toLowerCase() === category);
    if (!inType && !inTags) return false;
  }

  if (options.search) {
    const needle = options.search.toLowerCase();
    const haystack = [
      product.title,
      product.description,
      product.productType,
      ...product.tags,
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(needle)) return false;
  }

  return true;
}

function salesExcludedHandle(): string {
  return shopifyEnv.donationProductHandle;
}

export async function getProducts(
  options: ProductsOptions = {},
): Promise<Product[]> {
  // shortcut: one Storefront page (250 products) is plenty for a one-person
  // studio; add cursor pagination when the catalogue can exceed it.
  const first = Math.min(options.first ?? 250, 250);

  let products: Product[];
  if (!isShopifyStorefrontConfigured) {
    products = mockProducts;
  } else {
    const data = await storefrontFetch<ProductsData>(
      `query Products($first: Int!) {
        products(first: $first) { nodes { ${PRODUCT_LIST_FIELDS} } }
      }`,
      { first },
    );
    products = data.products.nodes.map(normalise);
  }

  const filtered = products.filter((product) => matches(product, options));
  return sortProducts(filtered, options.sort ?? "featured").slice(0, first);
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const products = await getProducts();
  return products.slice(0, limit);
}

export async function getProduct(handle: string): Promise<Product | null> {
  if (!isShopifyStorefrontConfigured) {
    return mockProducts.find((product) => product.handle === handle) ?? null;
  }

  const data = await storefrontFetch<ProductData>(
    `query Product($handle: String!) {
      product(handle: $handle) { ${PRODUCT_FIELDS} }
    }`,
    { handle },
  );

  return data.product ? normalise(data.product) : null;
}

export async function getRelatedProducts(product: Product): Promise<Product[]> {
  const products = await getProducts();
  const related = products.filter(
    (candidate) =>
      candidate.id !== product.id && candidate.productType === product.productType,
  );

  // Keep the row full when a category has only a couple of siblings.
  if (related.length < 4) {
    for (const candidate of products) {
      if (related.length === 4) break;
      if (
        candidate.id !== product.id &&
        !related.some((item) => item.id === candidate.id)
      ) {
        related.push(candidate);
      }
    }
  }

  return related.slice(0, 4);
}

export async function getDonationProduct(): Promise<Product | null> {
  return getProduct(shopifyEnv.donationProductHandle);
}
