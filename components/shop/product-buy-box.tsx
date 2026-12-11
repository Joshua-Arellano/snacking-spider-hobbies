"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product, ProductVariant } from "@/lib/shopify/types";
import { formatMoney } from "@/lib/utils";

export function ProductBuyBox({ product }: { product: Product }) {
  const [variant, setVariant] = useState<ProductVariant>(product.variants[0]!);
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<
    { kind: "idle" } | { kind: "busy" } | { kind: "added" } | { kind: "error"; message: string }
  >({ kind: "idle" });

  if (!variant) {
    return <p className="text-warmgray">This product is not available right now.</p>;
  }

  async function add() {
    setStatus({ kind: "busy" });

    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ merchandiseId: variant.id, quantity }),
      });
      const data = (await response.json().catch(() => null)) as
        | { count?: number; error?: string }
        | null;
      if (!response.ok) {
        setStatus({
          kind: "error",
          message: data?.error ?? "Could not add this to the cart.",
        });
        return;
      }
      if (typeof data?.count === "number") {
        window.dispatchEvent(
          new CustomEvent("ss:cart-updated", { detail: { count: data.count } }),
        );
      }
      setStatus({ kind: "added" });
    } catch {
      setStatus({ kind: "error", message: "Could not add this to the cart." });
    }
  }

  return (
    <div className="space-y-5">
      <p className="font-serif text-2xl">
        {formatMoney(variant.price.amount, variant.price.currencyCode)}
      </p>

      {product.variants.length > 1 ? (
        <div className="space-y-1.5">
          <label htmlFor="variant" className="text-sm font-medium">
            Option
          </label>
          <select
            id="variant"
            value={variant.id}
            onChange={(event) => {
              const next = product.variants.find(
                (candidate) => candidate.id === event.target.value,
              );
              if (next) setVariant(next);
              setStatus({ kind: "idle" });
            }}
            className="w-full rounded-xl border border-ink/60 bg-cream px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
          >
            {product.variants.map((candidate) => (
              <option
                key={candidate.id}
                value={candidate.id}
                disabled={!candidate.availableForSale}
              >
                {candidate.title}
                {candidate.availableForSale ? "" : " — sold out"}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="flex items-end gap-3">
        <div className="space-y-1.5">
          <label htmlFor="quantity" className="text-sm font-medium">
            Quantity
          </label>
          <input
            id="quantity"
            type="number"
            min={1}
            max={99}
            value={quantity}
            onChange={(event) =>
              setQuantity(
                Math.max(1, Math.min(99, Number(event.target.value) || 1)),
              )
            }
            className="w-20 rounded-xl border border-ink/60 bg-cream px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={add}
          disabled={!variant.availableForSale || status.kind === "busy"}
          className="rounded-pill bg-terracotta px-6 py-2.5 text-sm font-semibold text-cream disabled:cursor-not-allowed disabled:opacity-60"
        >
          {variant.availableForSale
            ? status.kind === "busy"
              ? "Adding…"
              : "Add to cart"
            : "Sold out"}
        </button>
      </div>

      <div aria-live="polite" className="min-h-6 text-sm">
        {status.kind === "added" ? (
          <p className="text-emerald-800">
            Added.{" "}
            <Link href="/cart" className="underline">
              View cart
            </Link>
            .
          </p>
        ) : null}
        {status.kind === "error" ? (
          <p className="text-red-800">{status.message}</p>
        ) : null}
      </div>

      <p className="text-sm text-warmgray">
        Checkout is handled securely by Shopify. Card details never touch this
        site.
      </p>
    </div>
  );
}
