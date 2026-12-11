import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductBuyBox } from "@/components/shop/product-buy-box";
import { ProductCard } from "@/components/shop/product-card";
import { ProductGallery } from "@/components/shop/product-gallery";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { getProduct, getProducts, getRelatedProducts } from "@/lib/shopify/products";
import { safeShopifyHtml } from "@/lib/sanitize";
import { absoluteUrl, safeJsonLd } from "@/lib/utils";

export const revalidate = 300;

type Props = { params: Promise<{ handle: string }> };

export async function generateStaticParams() {
  try {
    const products = await getProducts({ first: 250 });
    return products.map((product) => ({ handle: product.handle }));
  } catch {
    // A cold Shopify API must not fail the whole build; render on demand.
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  let product: Awaited<ReturnType<typeof getProduct>>;
  try {
    product = await getProduct(handle);
  } catch {
    return { title: "Product" };
  }
  if (!product) return { title: "Product not found" };

  const image = product.featuredImage?.url;
  return {
    title: product.title,
    description: product.description.slice(0, 160),
    alternates: { canonical: `/shop/${product.handle}` },
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 160),
      type: "website",
      url: absoluteUrl(`/shop/${product.handle}`),
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  let product: Awaited<ReturnType<typeof getProduct>>;
  try {
    product = await getProduct(handle);
  } catch (error) {
    console.error("product query failed:", error);
    return (
      <Container className="py-12 sm:py-16">
        <Alert tone="warning" title="Shop temporarily unavailable">
          This product could not be loaded. Refresh in a moment.
        </Alert>
      </Container>
    );
  }
  if (!product) notFound();

  const related = await getRelatedProducts(product).catch(() => []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((image) => image.url),
    brand: { "@type": "Brand", name: product.vendor },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: product.priceRange.minVariantPrice.currencyCode,
      lowPrice: product.priceRange.minVariantPrice.amount,
      highPrice: product.priceRange.maxVariantPrice.amount,
      availability: product.availableForSale
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: absoluteUrl(`/shop/${product.handle}`),
    },
  };

  return (
    <Container className="py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-warmgray">
        <ol className="flex gap-2">
          <li>
            <Link href="/shop" className="hover:text-terracotta">
              Shop
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link
              href={`/shop?category=${encodeURIComponent(product.productType)}`}
              className="hover:text-terracotta"
            >
              {product.productType}
            </Link>
          </li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} title={product.title} />

        <div>
          <div className="flex flex-wrap gap-2">
            {product.productType ? (
              <Badge tone="mustard">{product.productType}</Badge>
            ) : null}
            {product.tags.includes("made-to-order") ? (
              <Badge tone="terracotta">Made to order</Badge>
            ) : null}
            {!product.availableForSale ? (
              <Badge tone="muted">Sold out</Badge>
            ) : null}
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl">{product.title}</h1>
          <p className="mt-3 text-warmgray">{product.description}</p>

          <div className="mt-8">
            <ProductBuyBox product={product} />
          </div>
        </div>
      </div>

      {product.descriptionHtml ? (
        <div className="prose-warm mt-14 max-w-3xl">
          <h2>Details</h2>
          <div dangerouslySetInnerHTML={{ __html: safeShopifyHtml(product.descriptionHtml) }} />
        </div>
      ) : null}

      {related.length > 0 ? (
        <section className="mt-16">
          <h2 className="text-2xl">You might also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
    </Container>
  );
}
