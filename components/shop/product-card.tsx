import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/shopify/types";
import { formatMoney } from "@/lib/utils";

export function ProductCard({
  product,
  priority = false,
  headingLevel = 3,
}: {
  product: Product;
  priority?: boolean;
  headingLevel?: 2 | 3;
}) {
  const image = product.featuredImage;
  const Heading = `h${headingLevel}` as "h2" | "h3";

  return (
    <article>
      <Link href={`/shop/${product.handle}`} className="group block">
        <div className="relative aspect-square overflow-hidden rounded-card border border-ink/10 bg-cream-light">
          <Image
            src={image?.url ?? "/placeholders/square.svg"}
            alt={image?.altText ?? product.title}
            fill
            priority={priority}
            sizes="(max-width: 1023px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {!product.availableForSale ? (
            <span className="absolute left-2 top-2 rounded-pill bg-ink/80 px-2.5 py-1 text-xs font-semibold text-cream">
              Sold out
            </span>
          ) : null}
        </div>
        <Heading className="mt-3 text-base leading-snug group-hover:text-terracotta-deep">
          {product.title}
        </Heading>
        <p className="mt-1 text-sm text-warmgray">
          {formatMoney(
            product.priceRange.minVariantPrice.amount,
            product.priceRange.minVariantPrice.currencyCode,
          )}
        </p>
      </Link>
    </article>
  );
}
