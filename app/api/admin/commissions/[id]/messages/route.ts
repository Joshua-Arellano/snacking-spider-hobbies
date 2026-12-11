import { NextResponse } from "next/server";
import {
  addCommissionMessage,
  getCommission,
  getCommissionMessages,
  markMessagesRead,
} from "@/lib/commissions";
import { getOwner } from "@/lib/auth";
import { isSupabaseAdminConfigured } from "@/lib/env";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const owner = await getOwner();
  if (!owner) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!isSupabaseAdminConfigured) {
    return NextResponse.json({ messages: [] });
  }

  const commission = await getCommission(id);
  if (!commission) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const messages = await getCommissionMessages(id);
  if (messages.some((message) => message.sender === "client" && !message.read_by_owner)) {
    await markMessagesRead(id, "owner");
  }
  return NextResponse.json({ messages });
}

export async function POST(request: Request, context: Context) {
  if (Number(request.headers.get("content-length") ?? 0) > 8_000) {
    return NextResponse.json({ error: "Invalid message." }, { status: 413 });
  }

  const owner = await getOwner();
  if (!owner) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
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

  const commission = await getCommission(id);
  if (!commission) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const message = await addCommissionMessage(id, "owner", text);
  return NextResponse.json({ message });
}
