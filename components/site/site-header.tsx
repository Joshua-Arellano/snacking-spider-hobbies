import { getSiteSettings } from "@/lib/content";
import { CartLink } from "@/components/cart/cart-link";
import { Logo } from "@/components/site/logo";
import { MobileNav } from "@/components/site/mobile-nav";
import { NavLink } from "@/components/site/nav-link";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/lib/site";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/gallery", label: "Gallery" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/commissions", label: "Commissions" },
  { href: "/blog", label: "Build log" },
  { href: "/about", label: "About" },
];

export async function SiteHeader() {
  const settings = await getSiteSettings();
  const name = settings.title || site.name;

  return (
    <header className="sticky top-0 z-40 border-b border-rose/15 bg-ivory/90 backdrop-blur">
      <Container className="flex items-center justify-between gap-3 py-3">
        <Logo name={name} />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              className="rounded-pill px-3 py-1.5 text-sm font-medium hover:bg-petal/40"
              activeClassName="bg-petal/50 text-rose-deep"
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden sm:block">
            <CartLink />
          </div>
          <div className="hidden sm:block">
            <ButtonLink href="/commissions" size="sm" variant="accent">
              Commission
            </ButtonLink>
          </div>

          <MobileNav links={links} />
        </div>
      </Container>
    </header>
  );
}
