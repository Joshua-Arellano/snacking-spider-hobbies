import Image from "next/image";
import Link from "next/link";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { ProductCard } from "@/components/shop/product-card";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section";
import { getGalleryItems, getSiteSettings } from "@/lib/content";
import { getFeaturedProducts } from "@/lib/shopify/products";
import type { Metadata } from "next";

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
      <section className="relative overflow-hidden border-b border-ink/10 bg-cream">
        <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="mb-3 inline-flex rounded-pill bg-mustard/30 px-4 py-1 text-sm font-semibold text-ochre">
              One maker · one hook
            </p>
            <h1 className="text-4xl leading-tight sm:text-5xl">
              Handmade crochet for people who love soft, strange, wonderful
              things.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-warmgray">
              {settings.tagline} Browse ready-made pieces, or commission
              something made just for you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/shop" size="lg">
                Shop the collection
              </ButtonLink>
              <ButtonLink href="/commissions" variant="accent" size="lg">
                Start a commission
              </ButtonLink>
            </div>
            <p className="mt-6 text-sm text-warmgray">
              Ships within the United States · Made to order · Repairs
              welcome
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute inset-0 -z-10 rounded-[3rem] bg-mustard/20 blur-2xl" />
            <Image
              src="/logo-512.png"
              alt="The Snacking Spider mascot nibbling yarn from a ball"
              width={512}
              height={512}
              priority
              className="mx-auto w-full max-w-sm"
            />
          </div>
        </Container>
      </section>

      <Section>
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Fresh from the hook"
              title="Featured pieces"
              description="A few favourites from the shop. Everything can be made in your colours."
            />
            <ButtonLink href="/shop" variant="outline">
              View all products
            </ButtonLink>
          </div>

          {shopDown ? (
            <Alert tone="warning" title="Shop temporarily unavailable" className="mt-8">
              The product feed could not be loaded. Refresh in a moment.
            </Alert>
          ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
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

      <section className="border-y border-ink/10 bg-terracotta text-cream">
        <Container className="grid items-center gap-8 py-14 sm:py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-3xl text-cream sm:text-4xl">
              Have an idea that doesn&apos;t exist yet?
            </h2>
            <p className="mt-4 max-w-xl text-cream">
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
              className="border-cream/40 text-cream hover:bg-cream/10"
            >
              See past work
            </ButtonLink>
          </div>
        </Container>
      </section>

      <Section>
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="The gallery"
              title="Recent makes"
              description="Little windows into the studio. Tap any piece to see it larger."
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
          <div className="grid gap-6 rounded-card border border-ink/10 bg-cream-light p-8 sm:grid-cols-2 sm:p-10">
            <div>
              <h2 className="text-2xl">Tip the yarn fund</h2>
              <p className="mt-3 text-warmgray">
                {settings.donation_note ??
                  "Every tip goes straight into yarn, stuffing and shipping supplies."}
              </p>
              <ButtonLink href="/donate" variant="accent" className="mt-5">
                Donate
              </ButtonLink>
            </div>
            <div>
              <h2 className="text-2xl">Get the studio notes</h2>
              <p className="mt-3 text-warmgray">
                Occasional emails about new pieces, patterns and behind-the-scenes
                builds. No spam, ever.
              </p>
              <ButtonLink href="/blog" variant="outline" className="mt-5">
                Read the build log
              </ButtonLink>
            </div>
          </div>
          <p className="mt-6 text-center text-sm text-warmgray">
            Questions first?{" "}
            <Link
              href="/contact"
              className="text-terracotta underline underline-offset-2"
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
