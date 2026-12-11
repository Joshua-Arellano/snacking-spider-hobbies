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
  const madeToOrder = product.tags.some(
    (tag) => tag.toLowerCase() === "made to order" || tag === "made-to-order",
  );
  const craftedFor = ["Made to order", "Sold out", "Ready to ship", "Sets", "Studio mascot"];
  const category =
    product.tags.find((tag) => !craftedFor.includes(tag)) || product.productType;

  return (
    <article className="group">
      <Link
        href={`/shop/${product.handle}`}
        className="block rounded-[1.6rem] border border-rose/15 bg-shell p-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-rose/30 hover:shadow-[0_26px_50px_-38px_rgb(74_52_59_/_0.7)]"
      >
        <div className="relative aspect-square overflow-hidden rounded-[1.2rem] bg-petal/25">
          <Image
            src={image?.url ?? "/placeholders/square.svg"}
            alt={image?.altText ?? product.title}
            fill
            priority={priority}
            sizes="(max-width: 1023px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          {!product.availableForSale ? (
            <span className="absolute left-2.5 top-2.5 rounded-pill bg-ink/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-ivory">
              Sold out
            </span>
          ) : madeToOrder ? (
            <span className="absolute left-2.5 top-2.5 rounded-pill bg-ivory/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-rose-deep">
              Made to order
            </span>
          ) : null}
        </div>

        <div className="px-1 pb-1 pt-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose">
            {category || "Handmade"}
          </p>
          <Heading className="mt-1 text-base leading-snug group-hover:text-rose-deep">
            {product.title}
          </Heading>
          <div className="mt-2 flex items-center justify-between gap-2 text-sm">
            <p className="font-medium text-rose-deep">
              {formatMoney(
                product.priceRange.minVariantPrice.amount,
                product.priceRange.minVariantPrice.currencyCode,
              )}
            </p>
            <span aria-hidden className="text-xs text-mauve">
              View →
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
