import { NextResponse } from "next/server";
import {
  addCommissionMessage,
  getCommissionByToken,
  updateCommissionStatus,
} from "@/lib/commissions";
import { sendEmail } from "@/lib/email/client";
import {
  ownerQuoteAcceptedEmail,
  statusUpdateEmail,
} from "@/lib/email/templates";
import { emailEnv, isEmailConfigured, isSupabaseAdminConfigured } from "@/lib/env";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { absoluteUrl } from "@/lib/utils";

type Context = { params: Promise<{ token: string }> };

export async function POST(request: Request, context: Context) {
  const { token } = await context.params;

  if (!isSupabaseAdminConfigured) {
    return NextResponse.json({ ok: true, demo: true });
  }

  const ip = getClientIp(request);
  if (!rateLimit(`accept:${ip}`, 10, 60_000).ok) {
    return NextResponse.json({ error: "Slow down a moment." }, { status: 429 });
  }

  const commission = await getCommissionByToken(token);
  if (!commission) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  if (commission.status !== "quoted") {
    return NextResponse.json(
      { error: "There is no quote to accept." },
      { status: 409 },
    );
  }

  const updated = await updateCommissionStatus(commission.id, "accepted");
  if (!updated) {
    return NextResponse.json({ error: "Could not update." }, { status: 500 });
  }

  await addCommissionMessage(
    commission.id,
    "client",
    "I've accepted the quote — thank you!",
  );

  const statusUrl = absoluteUrl(`/commissions/status/${token}`);
  await Promise.all([
    sendEmail({
      to: commission.email,
      ...statusUpdateEmail(commission.name, "accepted", statusUrl),
    }),
    isEmailConfigured && emailEnv.owner
      ? sendEmail({
          to: emailEnv.owner,
          ...ownerQuoteAcceptedEmail(
            commission.name,
            absoluteUrl(`/admin/commissions/${commission.id}`),
          ),
        })
      : Promise.resolve(),
  ]);

  return NextResponse.json({ ok: true, status: "accepted" });
}
