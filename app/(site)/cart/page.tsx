import type { Metadata } from "next";
import { CartContents } from "@/components/cart/cart-contents";
import { Container } from "@/components/ui/container";
import { getCart } from "@/lib/shopify/cart";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const cart = await getCart();

  return (
    <Container className="py-12 sm:py-16">
      <h1 className="text-4xl">Your cart</h1>
      <div className="mt-8">
        <CartContents initialCart={cart} />
      </div>
    </Container>
  );
}
