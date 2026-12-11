import { cookies } from "next/headers";
import { isShopifyStorefrontConfigured } from "@/lib/env";
import { mockProducts } from "@/lib/shopify/mock";
import { getProducts } from "@/lib/shopify/products";
import { storefrontFetch } from "@/lib/shopify/storefront";
import type { Cart, CartLine, Product, ProductVariant } from "@/lib/shopify/types";

const CART_COOKIE = "ss_cart_id";
const DEMO_COOKIE = "ss_demo_cart";
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

type DemoLine = { merchandiseId: string; quantity: number };

const CART_FIELDS = `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost { subtotalAmount { amount currencyCode } }
    lines(first: 100) {
      nodes {
        id
        quantity
        cost { totalAmount { amount currencyCode } }
        merchandise {
          ... on ProductVariant {
            id
            title
            price { amount currencyCode }
            product {
              title
              handle
              featuredImage { url altText width height }
            }
          }
        }
      }
    }
  }
`;

type StorefrontCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: { amount: string; currencyCode: string } };
  lines: {
    nodes: {
      id: string;
      quantity: number;
      cost: { totalAmount: { amount: string; currencyCode: string } };
      merchandise: {
        id: string;
        title: string;
        price: { amount: string; currencyCode: string };
        product: {
          title: string;
          handle: string;
          featuredImage: CartLine["merchandise"]["product"]["featuredImage"];
        };
      };
    }[];
  };
};

type CartUserError = { field: string[] | null; message: string };

class CartRejectedError extends Error {}

export { CartRejectedError };

function isMissingCart(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  return (
    message.includes("cart") &&
    (message.includes("not exist") ||
      message.includes("not found") ||
      message.includes("invalid"))
  );
}

function pickCart(cart: StorefrontCart | null, errors: CartUserError[]): Cart {
  if (errors.length > 0) throw new CartRejectedError(errors[0]!.message);
  if (!cart) throw new Error("Shopify returned an empty cart.");
  return normaliseCart(cart);
}

function emptyCart(): Cart {
  return {
    id: null,
    checkoutUrl: null,
    totalQuantity: 0,
    cost: { subtotalAmount: { amount: "0.00", currencyCode: "USD" } },
    lines: [],
  };
}

function normaliseCart(cart: StorefrontCart): Cart {
  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    cost: cart.cost,
    lines: cart.lines.nodes.map((line) => ({ ...line })),
  };
}

async function readDemoLines(): Promise<DemoLine[]> {
  const raw = (await cookies()).get(DEMO_COOKIE)?.value;
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (line): line is DemoLine =>
          typeof line === "object" &&
          line !== null &&
          typeof (line as DemoLine).merchandiseId === "string" &&
          Number.isInteger((line as DemoLine).quantity) &&
          (line as DemoLine).quantity > 0,
      )
      .slice(0, 25)
      .map((line) => ({
        ...line,
        quantity: Math.min(99, line.quantity),
      }));
  } catch {
    return [];
  }
}

async function writeDemoLines(lines: DemoLine[]): Promise<void> {
  if (lines.length === 0) {
    (await cookies()).delete(DEMO_COOKIE);
    return;
  }
  (await cookies()).set(DEMO_COOKIE, JSON.stringify(lines), COOKIE_OPTIONS);
}

async function buildDemoCart(lines: DemoLine[]): Promise<Cart> {
  if (lines.length === 0) {
    return { ...emptyCart(), checkoutUrl: "/checkout/demo" };
  }

  // The demo catalogue includes the donation product; getProducts hides it
  // from the shop grid, so read the raw list here.
  const products = isShopifyStorefrontConfigured
    ? await getProducts()
    : mockProducts;
  const catalogue = new Map<
    string,
    { product: Product; variant: ProductVariant }
  >();
  for (const product of products) {
    for (const variant of product.variants) {
      catalogue.set(variant.id, { product, variant });
    }
  }

  const cartLines: CartLine[] = [];
  let total = 0;
  let quantity = 0;
  let currency = "USD";

  for (const line of lines) {
    const entry = catalogue.get(line.merchandiseId);
    if (!entry) continue;

    const { product, variant } = entry;
    const amount = Number(variant.price.amount) * line.quantity;
    total += amount;
    quantity += line.quantity;
    currency = variant.price.currencyCode;

    cartLines.push({
      id: line.merchandiseId,
      quantity: line.quantity,
      merchandise: {
        id: variant.id,
        title: variant.title,
        price: variant.price,
        product: {
          title: product.title,
          handle: product.handle,
          featuredImage: product.featuredImage,
        },
      },
      cost: {
        totalAmount: { amount: amount.toFixed(2), currencyCode: currency },
      },
    });
  }

  return {
    id: "demo",
    checkoutUrl: "/checkout/demo",
    totalQuantity: quantity,
    cost: {
      subtotalAmount: { amount: total.toFixed(2), currencyCode: currency },
    },
    lines: cartLines,
  };
}

export async function getCart(): Promise<Cart> {
  if (!isShopifyStorefrontConfigured) {
    return buildDemoCart(await readDemoLines());
  }

  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return emptyCart();

  try {
    const data = await storefrontFetch<{ cart: StorefrontCart | null }>(
      `query Cart($id: ID!) { cart(id: $id) { ...CartFields } } ${CART_FIELDS}`,
      { id: cartId },
      { cache: "no-store" },
    );
    return data.cart ? normaliseCart(data.cart) : emptyCart();
  } catch {
    return emptyCart();
  }
}

export async function addCartLines(
  lines: { merchandiseId: string; quantity: number }[],
): Promise<Cart> {
  if (!isShopifyStorefrontConfigured) {
    const known = new Set(
      mockProducts.flatMap((product) => product.variants.map((variant) => variant.id)),
    );
    for (const line of lines) {
      if (!known.has(line.merchandiseId)) {
        throw new CartRejectedError("That product is no longer available.");
      }
    }

    const current = await readDemoLines();
    for (const line of lines) {
      const existing = current.find(
        (item) => item.merchandiseId === line.merchandiseId,
      );
      if (existing) {
        existing.quantity = Math.min(99, existing.quantity + line.quantity);
      } else if (current.length < 25) {
        current.push({
          merchandiseId: line.merchandiseId,
          quantity: Math.min(99, line.quantity),
        });
      }
    }
    await writeDemoLines(current);
    return buildDemoCart(current);
  }

  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  const input = lines.map((line) => ({
    merchandiseId: line.merchandiseId,
    quantity: line.quantity,
  }));

  if (!cartId) return createCart(input);

  try {
    const data = await storefrontFetch<{
      cartLinesAdd: { cart: StorefrontCart | null; userErrors: CartUserError[] };
    }>(
      `mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ...CartFields } userErrors { field message } }
      } ${CART_FIELDS}`,
      { cartId, lines: input },
      { cache: "no-store" },
    );
    return pickCart(data.cartLinesAdd.cart, data.cartLinesAdd.userErrors);
  } catch (error) {
    // Shopify said no (stock, unpublished variant): show that, keep the cart.
    if (error instanceof CartRejectedError || !isMissingCart(error)) throw error;
    // The stored cart is gone; start a fresh one.
    (await cookies()).delete(CART_COOKIE);
    return createCart(input);
  }
}

async function createCart(
  lines: { merchandiseId: string; quantity: number }[],
): Promise<Cart> {
  const data = await storefrontFetch<{
    cartCreate: { cart: StorefrontCart | null; userErrors: CartUserError[] };
  }>(
    `mutation CartCreate($input: CartInput!) {
      cartCreate(input: $input) { cart { ...CartFields } userErrors { field message } }
    } ${CART_FIELDS}`,
    { input: { lines } },
    { cache: "no-store" },
  );
  const cart = pickCart(data.cartCreate.cart, data.cartCreate.userErrors);
  if (cart.id) {
    (await cookies()).set(CART_COOKIE, cart.id, COOKIE_OPTIONS);
  }
  return cart;
}

export async function updateCartLine(
  lineId: string,
  quantity: number,
): Promise<Cart> {
  if (!isShopifyStorefrontConfigured) {
    const current = await readDemoLines();
    const line = current.find((item) => item.merchandiseId === lineId);
    if (line) line.quantity = Math.min(99, quantity);
    const kept = current.filter((item) => item.quantity > 0);
    await writeDemoLines(kept);
    return buildDemoCart(kept);
  }

  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return emptyCart();

  try {
    const data = await storefrontFetch<{
      cartLinesUpdate: { cart: StorefrontCart | null; userErrors: CartUserError[] };
    }>(
      `mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
        cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ...CartFields } userErrors { field message } }
      } ${CART_FIELDS}`,
      { cartId, lines: [{ id: lineId, quantity }] },
      { cache: "no-store" },
    );
    return pickCart(data.cartLinesUpdate.cart, data.cartLinesUpdate.userErrors);
  } catch (error) {
    if (error instanceof CartRejectedError || !isMissingCart(error)) throw error;
    (await cookies()).delete(CART_COOKIE);
    return emptyCart();
  }
}

export async function removeCartLine(lineId: string): Promise<Cart> {
  if (!isShopifyStorefrontConfigured) {
    const current = (await readDemoLines()).filter(
      (item) => item.merchandiseId !== lineId,
    );
    await writeDemoLines(current);
    return buildDemoCart(current);
  }

  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return emptyCart();

  try {
    const data = await storefrontFetch<{
      cartLinesRemove: { cart: StorefrontCart | null; userErrors: CartUserError[] };
    }>(
      `mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
        cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ...CartFields } userErrors { field message } }
      } ${CART_FIELDS}`,
      { cartId, lineIds: [lineId] },
      { cache: "no-store" },
    );
    return pickCart(data.cartLinesRemove.cart, data.cartLinesRemove.userErrors);
  } catch (error) {
    if (error instanceof CartRejectedError || !isMissingCart(error)) throw error;
    (await cookies()).delete(CART_COOKIE);
    return emptyCart();
  }
}
