import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { isShopifyStorefrontConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function DemoCheckoutPage() {
  // Real carts link straight to Shopify; this page only explains demo mode.
  if (isShopifyStorefrontConfigured) redirect("/cart");

  return (
    <Container className="max-w-2xl py-20">
      <h1 className="text-4xl">Checkout is not connected yet</h1>
      <Alert tone="warning" title="Demo mode" className="mt-6">
        <p>
          This site is running without a Shopify store, so checkout is disabled.
          Add your Storefront API credentials (see <code>.env.example</code>) to
          enable real Shopify hosted checkout. No card data is ever handled by
          this site.
        </p>
      </Alert>
      <div className="mt-8 flex gap-3">
        <ButtonLink href="/cart">Back to cart</ButtonLink>
        <ButtonLink href="/shop" variant="outline">
          Keep shopping
        </ButtonLink>
      </div>
    </Container>
  );
}
