"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function NavLink({
  href,
  className,
  activeClassName,
  exact = false,
  ...props
}: ComponentProps<typeof Link> & { activeClassName?: string; exact?: boolean }) {
  const pathname = usePathname();
  const target = String(href);
  const active =
    pathname === target || (!exact && pathname.startsWith(`${target}/`));

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(className, active && activeClassName)}
      {...props}
    />
  );
}
