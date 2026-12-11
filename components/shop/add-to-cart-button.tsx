"use client";

import { useState } from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/utils";

type DonationVariant = { id: string; title: string; amount: string };

export function DonationTiers({
  variants,
  currency,
}: {
  variants: DonationVariant[];
  currency: string;
}) {
  const [selected, setSelected] = useState(variants[0]?.id ?? "");
  const [status, setStatus] = useState<
    { kind: "idle" } | { kind: "busy" } | { kind: "added" } | { kind: "error"; message: string }
  >({ kind: "idle" });

  async function add() {
    if (!selected) return;
    setStatus({ kind: "busy" });

    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ merchandiseId: selected, quantity: 1 }),
      });
      const data = (await response.json().catch(() => null)) as
        | { count?: number; error?: string }
        | null;
      if (!response.ok) {
        setStatus({
          kind: "error",
          message: data?.error ?? "Could not add the tip to your cart.",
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
      setStatus({
        kind: "error",
        message: "Could not add the tip to your cart.",
      });
    }
  }

  return (
    <div>
      <fieldset>
        <legend className="text-sm font-medium">Choose an amount</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {variants.map((variant) => (
            <label
              key={variant.id}
              className={
                variant.id === selected
                  ? "cursor-pointer rounded-card border-2 border-terracotta bg-terracotta/10 px-5 py-3 text-center has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink has-[:focus-visible]:ring-offset-2"
                  : "cursor-pointer rounded-card border border-ink/60 bg-cream-light px-5 py-3 text-center hover:border-terracotta/50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink has-[:focus-visible]:ring-offset-2"
              }
            >
              <input
                type="radio"
                name="donation"
                value={variant.id}
                checked={variant.id === selected}
                onChange={() => {
                  setSelected(variant.id);
                  setStatus({ kind: "idle" });
                }}
                className="sr-only"
              />
              <span className="block font-serif text-xl">
                {formatMoney(variant.amount, currency)}
              </span>
              <span className="block text-xs text-warmgray">{variant.title}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={add}
          disabled={status.kind === "busy"}
          className="rounded-pill bg-mustard px-6 py-2.5 text-sm font-semibold text-ink disabled:opacity-60"
        >
          {status.kind === "busy" ? "Adding…" : "Add to cart"}
        </button>
        <div aria-live="polite" className="text-sm">
          {status.kind === "added" ? (
            <p className="text-emerald-800">
              Added.{" "}
              <Link href="/cart" className="underline">
                Go to cart
              </Link>
              .
            </p>
          ) : null}
          {status.kind === "error" ? (
            <p className="text-red-800">{status.message}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
