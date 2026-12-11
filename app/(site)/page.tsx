import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { ProductCard } from "@/components/shop/product-card";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section";
import { getGalleryItems, getSiteSettings } from "@/lib/content";
import { getFeaturedProducts } from "@/lib/shopify/products";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 300;

export default async function HomePage() {
  const [products, gallery, settings] = await Promise.all([
    getFeaturedProducts(4).catch(() => null),
    getGalleryItems(),
    getSiteSettings(),
  ]);

  const featured = products ?? [];
  const shopDown = products === null;
  const featuredGallery = gallery.slice(0, 4);

  return (
    <>
      <section className="relative overflow-hidden border-b border-rose/15 bg-shell">
        <div aria-hidden className="wool-texture absolute inset-0 opacity-70" />
        <div
          aria-hidden
          className="absolute -right-24 top-8 size-96 rounded-full bg-petal/40 blur-3xl"
        />
        <Container className="relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-pill border border-rose/20 bg-ivory/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rose-deep">
              <span className="size-1.5 rounded-full bg-rose" />
              Amigurumi &amp; crochet, made by hand
            </p>
            <h1 className="mt-6 text-4xl leading-[1.05] sm:text-6xl">
              Soft, strange, and{" "}
              <em className="italic text-rose">stitched by hand</em>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-mauve">
              {settings.tagline} Browse what is ready, or bring me an idea for a
              commission — a character, a palette, a half-formed thought.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/shop" size="lg">
                Shop ready pieces
              </ButtonLink>
              <ButtonLink href="/commissions" variant="accent" size="lg">
                Start a commission
              </ButtonLink>
            </div>
            <div className="mt-8 flex items-center gap-3 text-sm text-mauve">
              <span aria-hidden className="yarn-rule w-12 shrink-0" />
              <p>Made in small batches · Ships within the United States</p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div
              aria-hidden
              className="absolute -inset-5 rounded-[3.5rem] bg-petal/50 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[2.5rem] border border-rose/20 bg-[#FDD6F6] p-4 shadow-[0_40px_80px_-50px_rgb(74_52_59_/_0.7)]">
              <Image
                src="/brand/logo.png"
                alt="The Snacking Spider mascot nibbling yarn from a ball"
                width={1200}
                height={888}
                priority
                className="w-full rounded-[1.9rem]"
              />
              <p className="pb-2 pt-3 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-rose-deep">
                One maker · one hook · a lot of yarn
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Section className="relative">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Fresh from the hook"
              title="Ready to go home"
              description="A few favourites from the shop. Everything can be remade in your colours."
            />
            <ButtonLink href="/shop" variant="outline">
              View all pieces
            </ButtonLink>
          </div>

          {shopDown ? (
            <Alert tone="warning" title="Shop temporarily unavailable" className="mt-8">
              The product feed could not be loaded. Refresh in a moment.
            </Alert>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">
              {featured.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={index === 0}
                />
              ))}
            </div>
          )}
        </Container>
      </Section>

      <section className="relative overflow-hidden border-y border-rose/15 bg-plum text-ivory">
        <div aria-hidden className="wool-texture absolute inset-0 opacity-40" />
        <Container className="relative grid items-center gap-8 py-16 sm:py-20 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">
              Commissions open
            </p>
            <h2 className="mt-3 max-w-xl text-3xl text-ivory sm:text-4xl">
              Have an idea that doesn&apos;t exist yet?
            </h2>
            <p className="mt-4 max-w-xl text-ivory/75">
              Commissions are the heart of what I do. Tell me about your
              character, your palette and your deadline — I&apos;ll handle the
              rest and send photos along the way.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <ButtonLink href="/commissions" variant="accent" size="lg">
              Start a commission
            </ButtonLink>
            <ButtonLink
              href="/portfolio"
              variant="outline"
              size="lg"
              className="border-ivory/35 text-ivory hover:bg-ivory/10"
            >
              See past work
            </ButtonLink>
          </div>
        </Container>
      </section>

      <Section className="border-b border-rose/15 bg-shell">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="The gallery"
              title="Recent makes"
              description="Real pieces, photographed in the studio. Tap any make to see it larger."
            />
            <ButtonLink href="/gallery" variant="outline">
              Open the gallery
            </ButtonLink>
          </div>
          <div className="mt-10">
            <GalleryGrid items={featuredGallery} filterable={false} />
          </div>
        </Container>
      </Section>

      <Section className="pb-20">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="stitched rounded-[1.75rem] bg-ivory p-8">
              <div aria-hidden className="yarn-rule mb-5 w-16" />
              <h2 className="text-2xl">Tip the yarn fund</h2>
              <p className="mt-3 text-mauve">
                {settings.donation_note ??
                  "Every tip goes straight into yarn, stuffing and shipping supplies."}
              </p>
              <ButtonLink href="/donate" variant="accent" className="mt-5">
                Donate
              </ButtonLink>
            </div>
            <div className="stitched rounded-[1.75rem] bg-petal/35 p-8">
              <div aria-hidden className="yarn-rule mb-5 w-16" />
              <h2 className="text-2xl">Studio notes</h2>
              <p className="mt-3 text-mauve">
                Occasional emails about new pieces and works in
                progress. No spam, ever.
              </p>
              <ButtonLink href="/blog" variant="outline" className="mt-5">
                Read the build log
              </ButtonLink>
            </div>
          </div>
          <p className="mt-8 text-center text-sm text-mauve">
            Questions first?{" "}
            <Link
              href="/contact"
              className="text-rose underline decoration-rose/40 underline-offset-4"
            >
              Send me a message
            </Link>
            .
          </p>
        </Container>
      </Section>
    </>
  );
}
