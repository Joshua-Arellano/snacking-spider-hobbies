import { NextResponse } from "next/server";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import {
  CartRejectedError,
  addCartLines,
  getCart,
  removeCartLine,
  updateCartLine,
} from "@/lib/shopify/cart";
import { cartLineSchema, cartUpdateSchema } from "@/lib/validation/cart";

function summarize(cart: Awaited<ReturnType<typeof getCart>>) {
  // Do not hand the Shopify cart GID to page JavaScript; the cookie owns it.
  return {
    id: null,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    cost: cart.cost,
    lines: cart.lines,
    count: cart.totalQuantity,
  };
}

function tooMany(): NextResponse {
  return NextResponse.json(
    { error: "Slow down a moment, then try again." },
    { status: 429 },
  );
}

function message(error: unknown, fallback: string): string {
  return error instanceof CartRejectedError ? error.message : fallback;
}

export async function GET(request: Request) {
  if (!rateLimit(`cart-get:${getClientIp(request)}`, 120, 60_000).ok) {
    return tooMany();
  }
  const cart = await getCart();
  return NextResponse.json(summarize(cart));
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 8_000) {
    return NextResponse.json({ error: "Invalid cart line." }, { status: 413 });
  }
  if (!rateLimit(`cart-add:${getClientIp(request)}`, 30, 60_000).ok) {
    return tooMany();
  }

  const body = await request.json().catch(() => null);
  const parsed = cartLineSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart line." }, { status: 400 });
  }

  try {
    const cart = await addCartLines([
      {
        merchandiseId: parsed.data.merchandiseId,
        quantity: parsed.data.quantity,
      },
    ]);
    return NextResponse.json(summarize(cart));
  } catch (error) {
    if (!(error instanceof CartRejectedError)) {
      console.error("add to cart failed:", error);
    }
    return NextResponse.json(
      { error: message(error, "Could not add to cart.") },
      { status: error instanceof CartRejectedError ? 409 : 500 },
    );
  }
}

export async function PATCH(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 8_000) {
    return NextResponse.json({ error: "Invalid update." }, { status: 413 });
  }
  if (!rateLimit(`cart-update:${getClientIp(request)}`, 60, 60_000).ok) {
    return tooMany();
  }

  const body = await request.json().catch(() => null);
  const parsed = cartUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  }

  try {
    const cart = await updateCartLine(parsed.data.lineId, parsed.data.quantity);
    return NextResponse.json(summarize(cart));
  } catch (error) {
    if (!(error instanceof CartRejectedError)) {
      console.error("update cart failed:", error);
    }
    return NextResponse.json(
      { error: message(error, "Could not update cart.") },
      { status: error instanceof CartRejectedError ? 409 : 500 },
    );
  }
}

export async function DELETE(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 8_000) {
    return NextResponse.json({ error: "Invalid line." }, { status: 413 });
  }
  if (!rateLimit(`cart-remove:${getClientIp(request)}`, 60, 60_000).ok) {
    return tooMany();
  }

  const body = await request.json().catch(() => null);
  const parsed = cartUpdateSchema
    .pick({ lineId: true })
    .safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid line." }, { status: 400 });
  }

  try {
    const cart = await removeCartLine(parsed.data.lineId);
    return NextResponse.json(summarize(cart));
  } catch (error) {
    if (!(error instanceof CartRejectedError)) {
      console.error("remove from cart failed:", error);
    }
    return NextResponse.json(
      { error: message(error, "Could not remove item.") },
      { status: error instanceof CartRejectedError ? 409 : 500 },
    );
  }
}
