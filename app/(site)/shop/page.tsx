import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductCard } from "@/components/shop/product-card";
import { Alert } from "@/components/ui/alert";
import { ShopFilters } from "@/components/shop/shop-filters";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { getProducts, type ProductSort } from "@/lib/shopify/products";
import { shopCategories } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/shop" },
  title: "Shop",
  description:
    "Ready-made plushies, one-off creatures and made-to-order favourites.",
};

export const revalidate = 300;

const validSorts: ProductSort[] = ["featured", "newest", "price-asc", "price-desc"];

type Search = { category?: string; sort?: string; q?: string };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const params = await searchParams;

  const category = shopCategories.find(
    (value) => value.toLowerCase() === params.category?.toLowerCase(),
  );
  const sort = validSorts.find((value) => value === params.sort) ?? "featured";
  const q = params.q?.trim() || undefined;

  return (
    <Container className="py-12 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-4xl">Shop</h1>
        <p className="mt-3 text-lg text-mauve">
          Ready-made pieces ship within a few days. Made-to-order items are
          crocheted just for you.
        </p>
      </header>

      <div className="mt-8 rounded-[1.5rem] border border-rose/15 bg-shell p-5">
        <ShopFilters category={category} sort={sort} q={q} />
      </div>

      <Suspense
        key={`${category ?? "all"}-${sort}-${q ?? ""}`}
        fallback={<ShopSkeleton />}
      >
        <ShopResults category={category} sort={sort} q={q} />
      </Suspense>
    </Container>
  );
}

async function ShopResults({
  category,
  sort,
  q,
}: {
  category?: string;
  sort: ProductSort;
  q?: string;
}) {
  let products: Awaited<ReturnType<typeof getProducts>>;
  try {
    products = await getProducts({ category, sort, search: q });
  } catch (error) {
    console.error("shop query failed:", error);
    return (
      <Alert tone="warning" title="Shop temporarily unavailable" className="mt-6">
        The product feed could not be loaded. Refresh in a moment.
      </Alert>
    );
  }

  return (
    <>
      <p className="mt-6 text-sm text-mauve">
        {products.length} {products.length === 1 ? "piece" : "pieces"}
        {category ? ` in ${category}` : ""}
        {q ? ` matching “${q}”` : ""}.
      </p>

      <div className="mt-6">
        {products.length === 0 ? (
          <EmptyState
            title="Nothing here yet"
            description="Try a different category or search term — or commission exactly what you're after."
            action={
              <ButtonLink href="/commissions" variant="accent">
                Start a commission
              </ButtonLink>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index === 0}
                headingLevel={2}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function ShopSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading pieces…</span>
      <div className="mt-6 h-5 w-32 animate-pulse rounded bg-rose/10" />
      <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="space-y-3">
            <div className="aspect-square animate-pulse rounded-card bg-rose/5" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-rose/10" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-rose/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
