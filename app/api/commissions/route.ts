import { NextResponse } from "next/server";
import { createCommission } from "@/lib/commissions";
import { sendEmail } from "@/lib/email/client";
import {
  commissionReceivedEmail,
  ownerNewCommissionEmail,
} from "@/lib/email/templates";
import {
  emailEnv,
  isEmailConfigured,
  isSupabaseAdminConfigured,
} from "@/lib/env";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { addCommissionFile } from "@/lib/commissions";
import { uploadCommissionFile, validateUpload } from "@/lib/storage";
import { verifyTurnstile } from "@/lib/turnstile";
import { absoluteUrl } from "@/lib/utils";
import { commissionSchema } from "@/lib/validation/commission";

export async function POST(request: Request) {
  // 8 MB per reference image, five images, plus form fields.
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 42 * 1024 * 1024) {
    return NextResponse.json(
      { error: "That upload is too large. Keep it under 40 MB." },
      { status: 413 },
    );
  }

  const ip = getClientIp(request);
  const limit = rateLimit(`commission:${ip}`, 4, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const parsed = commissionSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    itemType: formData.get("itemType"),
    characterOrDesign: formData.get("characterOrDesign"),
    colors: formData.get("colors") ?? undefined,
    size: formData.get("size") ?? undefined,
    yarnPreference: formData.get("yarnPreference") ?? undefined,
    budget: formData.get("budget") ?? undefined,
    deadline: formData.get("deadline") ?? undefined,
    description: formData.get("description"),
    company: formData.get("company") ?? undefined,
    turnstileToken: formData.get("turnstileToken") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check your details." },
      { status: 400 },
    );
  }

  if (parsed.data.company) {
    // Honeypot filled: answer like success so bots do not learn the rule.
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
    return NextResponse.json({
      ok: true,
      demo: true,
      message:
        "Demo mode: connect Supabase to save commissions and open a live chat.",
    });
  }

  try {
    const commission = await createCommission(parsed.data);

    const files = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0)
      .slice(0, 5);

    for (const file of files) {
      const invalid = await validateUpload(file);
      if (invalid) continue;

      // A failed reference upload must not throw away the saved request.
      try {
        const uploaded = await uploadCommissionFile(commission.id, file);
        await addCommissionFile({
          commissionId: commission.id,
          storagePath: uploaded.path,
          filename: uploaded.filename,
        });
      } catch (error) {
        console.error("commission file upload failed:", error);
      }
    }

    const statusUrl = absoluteUrl(`/commissions/status/${commission.public_token}`);
    const summary = [
      `Item: ${commission.item_type}`,
      `Design: ${commission.character_or_design}`,
      `Budget: ${commission.budget ?? "not specified"}`,
      `Deadline: ${commission.deadline ?? "flexible"}`,
      "",
      commission.description,
    ].join("\n");

    await Promise.all([
      sendEmail({
        to: commission.email,
        ...commissionReceivedEmail(commission.name, statusUrl),
      }),
      isEmailConfigured && emailEnv.owner
        ? sendEmail({
            to: emailEnv.owner,
            replyTo: commission.email,
            ...ownerNewCommissionEmail(
              commission.name,
              commission.email,
              summary,
              absoluteUrl(`/admin/commissions/${commission.id}`),
            ),
          })
        : Promise.resolve(),
    ]);

    return NextResponse.json({
      ok: true,
      token: commission.public_token,
      statusUrl: `/commissions/status/${commission.public_token}`,
    });
  } catch (error) {
    console.error("commission submission failed:", error);
    return NextResponse.json(
      { error: "Could not submit your request. Please try again." },
      { status: 500 },
    );
  }
}
