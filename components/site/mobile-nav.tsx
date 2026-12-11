"use client";

import { useEffect, useRef, useState } from "react";
import { CartLink } from "@/components/cart/cart-link";
import { NavLink } from "@/components/site/nav-link";

type LinkItem = { href: string; label: string };

export function MobileNav({ links }: { links: LinkItem[] }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (panel.current && !panel.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={panel} className="relative lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
        className="rounded-pill px-3 py-1.5 text-sm font-medium hover:bg-petal/40"
      >
        Menu
      </button>

      {open ? (
        <div
          id="mobile-menu"
          className="absolute right-0 z-50 mt-2 w-52 rounded-card border border-rose/15 bg-shell p-2 shadow-lg"
        >
          {links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm hover:bg-petal/40"
              activeClassName="bg-petal/50 text-rose-deep"
            >
              {link.label}
            </NavLink>
          ))}
          <div className="mt-1 border-t border-rose/15 pt-1">
            <CartLink className="block rounded-lg px-3 py-2 text-sm hover:bg-petal/40" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
