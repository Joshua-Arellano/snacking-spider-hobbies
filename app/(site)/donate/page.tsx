import type { Metadata } from "next";
import { DonationTiers } from "@/components/shop/add-to-cart-button";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getSiteSettings } from "@/lib/content";
import { getDonationProduct } from "@/lib/shopify/products";

export const metadata: Metadata = {
  alternates: { canonical: "/donate" },
  title: "Donate",
  description:
    "Tip the yarn fund and keep the hook moving. Every contribution goes straight into supplies.",
};

export const revalidate = 300;

export default async function DonatePage() {
  const [product, settings] = await Promise.all([
    getDonationProduct().catch(() => null),
    getSiteSettings(),
  ]);

  const variants =
    product?.variants.map((variant) => ({
      id: variant.id,
      title: variant.title,
      amount: variant.price.amount,
    })) ?? [];

  const currency =
    product?.priceRange.minVariantPrice.currencyCode ?? "USD";

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <header>
        <h1 className="text-4xl sm:text-5xl">Tip the yarn fund</h1>
        <p className="mt-4 text-lg text-warmgray">
          {settings.donation_note ??
            "Every tip goes straight into yarn, stuffing and shipping supplies."}
        </p>
      </header>

      {variants.length > 0 ? (
        <div className="mt-10">
          <DonationTiers variants={variants} currency={currency} />
          <p className="mt-4 text-sm text-warmgray">
            Donations are not physical products — nothing ships and no tax is
            charged. You&apos;ll still check out securely through Shopify.
          </p>
        </div>
      ) : (
        <Alert tone="warning" title="Donations aren't set up yet" className="mt-8">
          <p>
            Create a Shopify product with the handle{" "}
            <code>donation</code> and the tiers $3/$5/$10/$25, marked
            non-taxable with no shipping. See the README for the exact steps.
          </p>
        </Alert>
      )}

      <div className="mt-12 rounded-card border border-ink/10 bg-cream-light p-6">
        <h2 className="font-serif text-2xl">Prefer a custom amount?</h2>
        <p className="mt-2 text-warmgray">
          Larger contributions and gift cards can be arranged by email — or
          commission a piece instead, which supports the studio too.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/contact" variant="outline">
            Email me
          </ButtonLink>
          <ButtonLink href="/commissions" variant="accent">
            Start a commission
          </ButtonLink>
        </div>
      </div>
    </Container>
  );
}
