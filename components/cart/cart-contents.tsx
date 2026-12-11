"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Cart } from "@/lib/shopify/types";
import { formatMoney } from "@/lib/utils";

type Status =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "error"; message: string };

export function CartContents({ initialCart }: { initialCart: Cart }) {
  const [cart, setCart] = useState(initialCart);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function mutate(
    method: "PATCH" | "DELETE",
    body: { lineId: string; quantity?: number },
  ) {
    setStatus({ kind: "busy" });
    try {
      const response = await fetch("/api/cart", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        setStatus({
          kind: "error",
          message: data?.error ?? "Could not update the cart.",
        });
        return;
      }
      const next = (await response.json()) as Cart;
      setCart(next);
      window.dispatchEvent(
        new CustomEvent("ss:cart-updated", { detail: { count: next.totalQuantity } }),
      );
      setStatus({ kind: "idle" });
    } catch {
      setStatus({ kind: "error", message: "Could not update the cart." });
    }
  }

  if (cart.lines.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-ink/20 bg-cream-light px-6 py-14 text-center">
        <p className="font-serif text-2xl">Your cart is empty</p>
        <p className="mt-2 text-warmgray">
          Ready-made pieces and patterns live in the shop.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-pill bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  const demoCheckout = cart.checkoutUrl === "/checkout/demo";

  return (
    <div>
      <p className="mb-6 text-warmgray">
        {cart.totalQuantity} {cart.totalQuantity === 1 ? "item" : "items"}
      </p>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <ul className="space-y-4">
          {cart.lines.map((line) => (
            <li
              key={line.id}
              className="flex gap-4 rounded-card border border-ink/10 bg-cream-light p-4"
            >
              <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-ink/5">
                <Image
                  src={
                    line.merchandise.product.featuredImage?.url ??
                    "/placeholders/square.svg"
                  }
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/shop/${line.merchandise.product.handle}`}
                      className="font-medium hover:text-terracotta-deep"
                    >
                      {line.merchandise.product.title}
                    </Link>
                    {line.merchandise.title !== "Default Title" ? (
                      <p className="text-sm text-warmgray">
                        {line.merchandise.title}
                      </p>
                    ) : null}
                  </div>
                  <p className="font-medium">
                    {formatMoney(
                      line.cost.totalAmount.amount,
                      line.cost.totalAmount.currencyCode,
                    )}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <span className="text-warmgray">Quantity</span>
                  <div className="flex items-center rounded-pill border border-ink/60 bg-cream">
                    <button
                      type="button"
                      onClick={() =>
                        mutate("PATCH", {
                          lineId: line.id,
                          quantity: line.quantity - 1,
                        })
                      }
                      disabled={status.kind === "busy" || line.quantity <= 1}
                      aria-label={`Decrease quantity of ${line.merchandise.product.title}`}
                      className="px-3 py-1 text-base hover:text-terracotta-deep disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="w-8 text-center" aria-live="polite">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        mutate("PATCH", {
                          lineId: line.id,
                          quantity: line.quantity + 1,
                        })
                      }
                      disabled={status.kind === "busy" || line.quantity >= 99}
                      aria-label={`Increase quantity of ${line.merchandise.product.title}`}
                      className="px-3 py-1 text-base hover:text-terracotta-deep disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => mutate("DELETE", { lineId: line.id })}
                    disabled={status.kind === "busy"}
                    className="text-terracotta underline underline-offset-2 disabled:opacity-60"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-card border border-ink/10 bg-cream-light p-5">
          <h2 className="font-serif text-xl">Summary</h2>
          <div className="mt-3 flex justify-between text-sm">
            <span className="text-warmgray">Items</span>
            <span>{cart.totalQuantity}</span>
          </div>
          <div className="mt-2 flex justify-between font-semibold">
            <span>Subtotal</span>
            <span>
              {formatMoney(
                cart.cost.subtotalAmount.amount,
                cart.cost.subtotalAmount.currencyCode,
              )}
            </span>
          </div>
          <p className="mt-3 text-xs text-warmgray">
            Shipping and tax are calculated at checkout.
          </p>

          {cart.checkoutUrl ? (
            <a
              href={cart.checkoutUrl}
              className="mt-5 block rounded-pill bg-terracotta px-5 py-2.5 text-center text-sm font-semibold text-cream"
            >
              {demoCheckout ? "Demo checkout" : "Checkout"}
            </a>
          ) : null}
          {demoCheckout ? (
            <p className="mt-2 text-xs text-warmgray">
              Demo mode: checkout is not connected yet.
            </p>
          ) : null}

          <Link
            href="/shop"
            className="mt-3 block text-center text-sm text-warmgray underline underline-offset-2"
          >
            Keep shopping
          </Link>

          <p aria-live="polite" className="mt-3 text-sm text-red-800">
            {status.kind === "error" ? status.message : null}
          </p>
        </aside>
      </div>
    </div>
  );
}
