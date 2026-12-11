import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/commissions";
import { sendEmail } from "@/lib/email/client";
import { newsletterWelcomeEmail } from "@/lib/email/templates";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { newsletterSchema } from "@/lib/validation/newsletter";

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 16_000) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  const ip = getClientIp(request);
  const limit = rateLimit(`newsletter:${ip}`, 5, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  if (parsed.data.company) {
    return NextResponse.json({ ok: true });
  }

  const human = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!human) {
    return NextResponse.json(
      { error: "Spam check failed. Please try again." },
      { status: 400 },
    );
  }

  if (!isSupabaseAdminConfigured) {
    return NextResponse.json({ ok: true, demo: true });
  }

  try {
    const inserted = await addSubscriber(parsed.data.email);
    // Only welcome genuinely new addresses; repeat sign-ups stay quiet.
    if (inserted) {
      await sendEmail({ to: parsed.data.email, ...newsletterWelcomeEmail() });
    }
  } catch {
    return NextResponse.json(
      { error: "Could not subscribe right now. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
