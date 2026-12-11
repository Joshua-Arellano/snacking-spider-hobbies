import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/client";
import { contactEmail } from "@/lib/email/templates";
import { emailEnv, isEmailConfigured } from "@/lib/env";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { contactSchema } from "@/lib/validation/contact";

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 32_000) {
    return NextResponse.json({ error: "Message is too large." }, { status: 413 });
  }

  const ip = getClientIp(request);
  const limit = rateLimit(`contact:${ip}`, 4, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many messages. Please try again shortly." },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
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

  if (!isEmailConfigured || !emailEnv.owner) {
    return NextResponse.json({
      ok: true,
      demo: true,
      message: "Email isn't configured, so your message wasn't sent.",
    });
  }

  const result = await sendEmail({
    to: emailEnv.owner,
    replyTo: parsed.data.email,
    ...contactEmail(parsed.data.name, parsed.data.email, parsed.data.message),
  });

  if (!result.sent) {
    return NextResponse.json(
      { error: "Could not send your message. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
