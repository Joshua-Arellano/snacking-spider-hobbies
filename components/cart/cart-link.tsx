"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function CartLink({ className }: { className?: string }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    function load() {
      fetch("/api/cart")
        .then((response) => (response.ok ? response.json() : null))
        .then((cart: { count?: number } | null) => {
          if (active) setCount(cart?.count ?? 0);
        })
        .catch(() => {
          if (active) setCount(null);
        });
    }

    function onUpdate(event: Event) {
      const detail = (event as CustomEvent<{ count?: number }>).detail;
      if (typeof detail?.count === "number") setCount(detail.count);
    }

    load();
    window.addEventListener("ss:cart-updated", onUpdate);

    return () => {
      active = false;
      window.removeEventListener("ss:cart-updated", onUpdate);
    };
  }, []);

  return (
    <Link
      href="/cart"
      className={cn(
        "rounded-pill px-3 py-1.5 text-sm font-medium hover:bg-ink/5",
        className,
      )}
    >
      Cart
      {count ? (
        <span className="ml-1.5 rounded-full bg-terracotta px-1.5 py-0.5 text-xs font-semibold text-cream">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
