import { NextResponse } from "next/server";
import {
  addCommissionMessage,
  getCommissionByToken,
  getCommissionMessages,
  markMessagesRead,
} from "@/lib/commissions";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

type Context = { params: Promise<{ token: string }> };

export async function GET(request: Request, context: Context) {
  const { token } = await context.params;
  if (!isSupabaseAdminConfigured) {
    return NextResponse.json({ messages: [] });
  }

  const ip = getClientIp(request);
  if (!rateLimit(`chat-get:${ip}`, 60, 60_000).ok) {
    return NextResponse.json({ error: "Slow down a moment." }, { status: 429 });
  }

  const commission = await getCommissionByToken(token);
  if (!commission) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const messages = await getCommissionMessages(commission.id);
  if (messages.some((message) => message.sender === "owner" && !message.read_by_client)) {
    await markMessagesRead(commission.id, "client");
  }
  return NextResponse.json({ messages });
}

export async function POST(request: Request, context: Context) {
  if (Number(request.headers.get("content-length") ?? 0) > 8_000) {
    return NextResponse.json({ error: "Invalid message." }, { status: 413 });
  }

  const { token } = await context.params;
  const ip = getClientIp(request);
  const limit = rateLimit(`chat:${ip}`, 20, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Slow down a moment." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    body?: string;
  } | null;
  const text = body?.body?.trim();
  if (!text || text.length > 2000) {
    return NextResponse.json({ error: "Invalid message." }, { status: 400 });
  }

  if (!isSupabaseAdminConfigured) {
    return NextResponse.json({ ok: true, demo: true });
  }

  const commission = await getCommissionByToken(token);
  if (!commission) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const message = await addCommissionMessage(commission.id, "client", text);
  return NextResponse.json({ message });
}
