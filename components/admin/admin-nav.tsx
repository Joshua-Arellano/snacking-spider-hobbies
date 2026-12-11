import Link from "next/link";
import { signOut } from "@/app/admin/(dashboard)/actions";
import { NavLink } from "@/components/site/nav-link";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/commissions", label: "Commissions" },
  { href: "/admin/listings", label: "Listings" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/subscribers", label: "Subscribers" },
  { href: "/admin/content/gallery", label: "Gallery" },
  { href: "/admin/content/portfolio", label: "Portfolio" },
  { href: "/admin/content/posts", label: "Build log" },
  { href: "/admin/content/faqs", label: "FAQ" },
  { href: "/admin/content/testimonials", label: "Testimonials" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/audit", label: "Audit" },
];

export function AdminNav({ email }: { email: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream-light">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/admin" className="font-serif text-lg">
          Snacking Spider admin
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/" className="text-warmgray hover:text-ink">
            View site
          </Link>
          <span className="hidden text-warmgray sm:inline">{email}</span>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-pill border border-ink/20 px-3 py-1.5 font-medium hover:bg-ink/5"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      <nav aria-label="Admin" className="border-t border-ink/10">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-1 px-4 py-2 sm:px-6 lg:px-8">
          {links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              exact={link.href === "/admin"}
              className="rounded-pill px-3 py-1 text-sm text-warmgray hover:bg-ink/5 hover:text-ink"
              activeClassName="bg-ink/5 text-ink"
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
