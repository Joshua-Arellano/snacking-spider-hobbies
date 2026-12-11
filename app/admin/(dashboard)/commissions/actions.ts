"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/audit";
import { requireOwner } from "@/lib/auth";
import {
  addCommissionMessage,
  getCommission,
  updateCommissionStatus,
} from "@/lib/commissions";
import { canTransition } from "@/lib/commission-status";
import { sendEmail } from "@/lib/email/client";
import { quoteSentEmail, statusUpdateEmail } from "@/lib/email/templates";
import {
  emailEnv,
  isEmailConfigured,
  isShopifyAdminConfigured,
  shopifyEnv,
} from "@/lib/env";
import { createDraftOrder } from "@/lib/shopify/admin-products";
import { absoluteUrl } from "@/lib/utils";
import {
  commissionStatusSchema,
  quoteSchema,
} from "@/lib/validation/commission";

function detailUrl(id: string) {
  return `/admin/commissions/${id}`;
}

export async function updateStatusAction(formData: FormData) {
  const owner = await requireOwner();
  const parsed = commissionStatusSchema.safeParse({
    commissionId: formData.get("commissionId"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    redirect("/admin/commissions?error=invalid");
  }

  const commission = await getCommission(parsed.data.commissionId);
  if (!commission) redirect("/admin/commissions?error=missing");

  if (!canTransition(commission.status, parsed.data.status)) {
    redirect(`${detailUrl(commission.id)}?error=status`);
  }

  const updated = await updateCommissionStatus(commission.id, parsed.data.status);
  if (!updated) redirect(`${detailUrl(commission.id)}?error=save`);

  await addCommissionMessage(
    commission.id,
    "owner",
    `Status updated to “${parsed.data.status.replace(/_/g, " ")}”.`,
  );

  await Promise.all([
    sendEmail({
      to: commission.email,
      ...statusUpdateEmail(
        commission.name,
        parsed.data.status,
        absoluteUrl(`/commissions/status/${commission.public_token}`),
      ),
    }),
    recordAudit({
      actor: owner.email,
      action: "status",
      entity: "commission",
      entityId: commission.id,
      detail: { status: parsed.data.status },
    }),
  ]);

  revalidatePath(detailUrl(commission.id));
  revalidatePath("/admin/commissions");
  redirect(`${detailUrl(commission.id)}?saved=1`);
}

export async function sendQuoteAction(formData: FormData) {
  const owner = await requireOwner();
  const parsed = quoteSchema.safeParse({
    commissionId: formData.get("commissionId"),
    amount: formData.get("amount"),
    message: formData.get("message"),
    createDraftOrder: formData.get("createDraftOrder") === "on",
  });

  if (!parsed.success) {
    const id = String(formData.get("commissionId") ?? "");
    redirect(`${detailUrl(id)}?error=invalid`);
  }

  const commission = await getCommission(parsed.data.commissionId);
  if (!commission) redirect("/admin/commissions?error=missing");

  if (["shipped", "completed", "declined"].includes(commission.status)) {
    redirect(`${detailUrl(commission.id)}?error=status`);
  }

  let invoiceUrl: string | null = null;
  if (
    parsed.data.createDraftOrder &&
    isShopifyAdminConfigured &&
    shopifyEnv.depositVariantId
  ) {
    try {
      const draft = await createDraftOrder({
        variantId: shopifyEnv.depositVariantId,
        email: commission.email,
        note: `Commission deposit for ${commission.name} (${commission.id})`,
      });
      invoiceUrl = draft.invoiceUrl;
    } catch (error) {
      console.error("draft order failed:", error);
    }
  }

  const body = [
    `Quote: $${parsed.data.amount.toFixed(2)}`,
    "",
    parsed.data.message,
    invoiceUrl ? `\nDeposit invoice: ${invoiceUrl}` : "",
  ]
    .join("\n")
    .trim();

  const updated = await updateCommissionStatus(commission.id, "quoted");
  if (!updated) redirect(`${detailUrl(commission.id)}?error=save`);

  await addCommissionMessage(commission.id, "owner", body);

  const statusUrl = absoluteUrl(
    `/commissions/status/${commission.public_token}`,
  );

  await Promise.all([
    sendEmail({
      to: commission.email,
      ...quoteSentEmail(
        commission.name,
        parsed.data.amount,
        invoiceUrl
          ? `${parsed.data.message}\n\nDeposit invoice: ${invoiceUrl}`
          : parsed.data.message,
        statusUrl,
      ),
    }),
    isEmailConfigured && emailEnv.owner
      ? sendEmail({
          to: emailEnv.owner,
          subject: `Quote sent to ${commission.name}`,
          html: `<p>Quote of $${parsed.data.amount.toFixed(2)} sent.</p>`,
        })
      : Promise.resolve(),
    recordAudit({
      actor: owner.email,
      action: "quote",
      entity: "commission",
      entityId: commission.id,
      detail: { amount: parsed.data.amount, draftOrder: Boolean(invoiceUrl) },
    }),
  ]);

  revalidatePath(detailUrl(commission.id));
  revalidatePath("/admin/commissions");
  redirect(`${detailUrl(commission.id)}?quoted=1`);
}
