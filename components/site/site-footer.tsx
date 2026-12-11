import Link from "next/link";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { Container } from "@/components/ui/container";
import { getSiteSettings } from "@/lib/content";
import { site } from "@/lib/site";

const explore = [
  { href: "/shop", label: "Shop" },
  { href: "/gallery", label: "Gallery" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/blog", label: "Build log" },
];

const help = [
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/policies/shipping", label: "Shipping" },
  { href: "/policies/returns", label: "Returns" },
  { href: "/policies/privacy", label: "Privacy" },
];

export async function SiteFooter() {
  const settings = await getSiteSettings();
  const socials = Object.entries(settings.socials ?? {}).filter(
    ([, url]) => /^https?:\/\//i.test(url),
  );

  return (
    <footer className="mt-auto border-t border-ink/10 bg-cream-light">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-xl">{settings.title || site.name}</p>
          <p className="mt-2 text-sm text-warmgray">
            Crochet, amigurumi and commissions from a one-person studio.
          </p>
          <a
            href={`mailto:${settings.contact_email}`}
            className="mt-3 inline-block text-sm text-terracotta underline underline-offset-2"
          >
            {settings.contact_email}
          </a>
          {socials.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-3 text-sm">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="capitalize text-warmgray underline underline-offset-2 hover:text-ink"
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <nav aria-label="Explore">
          <p className="text-sm font-semibold uppercase tracking-wide">
            Explore
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {explore.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-warmgray hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help and policies">
          <p className="text-sm font-semibold uppercase tracking-wide">Help</p>
          <ul className="mt-3 space-y-2 text-sm">
            {help.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-warmgray hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide">
            Studio notes
          </p>
          <p className="mt-3 text-sm text-warmgray">
            Occasional emails about new pieces and what is on the hook.
          </p>
          <NewsletterForm />
        </div>
      </Container>

      <div className="border-t border-ink/10 py-4">
        <Container className="flex flex-wrap items-center justify-between gap-2 text-xs text-warmgray">
          <p>
            © {new Date().getFullYear()} {settings.title || site.name}
          </p>
          <p>Made by hand, slowly.</p>
        </Container>
      </div>
    </footer>
  );
}
