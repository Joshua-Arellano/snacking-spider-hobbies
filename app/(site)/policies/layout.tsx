import type { ReactNode } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";

const policies = [
  { href: "/policies/shipping", label: "Shipping" },
  { href: "/policies/returns", label: "Returns" },
  { href: "/policies/privacy", label: "Privacy" },
];

export default function PoliciesLayout({ children }: { children: ReactNode }) {
  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <nav aria-label="Policies" className="mb-8 flex flex-wrap gap-2">
        {policies.map((policy) => (
          <Link
            key={policy.href}
            href={policy.href}
            className="rounded-pill bg-ink/5 px-4 py-1.5 text-sm text-warmgray hover:bg-ink/10 hover:text-ink"
          >
            {policy.label}
          </Link>
        ))}
      </nav>
      <div className="prose-warm">{children}</div>
    </Container>
  );
}
