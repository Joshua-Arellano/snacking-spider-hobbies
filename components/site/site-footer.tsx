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
    <footer className="relative mt-auto overflow-hidden border-t border-rose/15 bg-plum text-ivory">
      <div aria-hidden className="wool-texture absolute inset-0 opacity-20" />
      <div className="relative">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-xl">{settings.title || site.name}</p>
          <p className="mt-2 text-sm text-ivory/70">
            Crochet, amigurumi and commissions from a one-person studio.
          </p>
          <a
            href={`mailto:${settings.contact_email}`}
            className="mt-3 inline-block text-sm text-petal underline underline-offset-2"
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
                    className="capitalize text-ivory/70 underline underline-offset-2 hover:text-petal"
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <nav aria-label="Explore">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">
            Explore
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {explore.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-ivory/70 hover:text-petal">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help and policies">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">Help</p>
          <ul className="mt-3 space-y-2 text-sm">
            {help.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-ivory/70 hover:text-petal">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="rounded-[1.5rem] bg-ivory p-5 text-ink">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose">
            Studio notes
          </p>
          <p className="mt-3 text-sm text-mauve">
            Occasional emails about new pieces and what is on the hook.
          </p>
          <NewsletterForm />
        </div>
      </Container>

      <div className="border-t border-ivory/10 py-4">
        <Container className="flex flex-wrap items-center justify-between gap-2 text-xs text-ivory/60">
          <p>
            © {new Date().getFullYear()} {settings.title || site.name}
          </p>
          <p>Made by hand, slowly.</p>
        </Container>
      </div>
      </div>
    </footer>
  );
}
