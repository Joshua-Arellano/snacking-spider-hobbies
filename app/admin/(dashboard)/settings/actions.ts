"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/audit";
import { requireOwner } from "@/lib/auth";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { siteSettingsSchema } from "@/lib/validation/content";

function value(formData: FormData, key: string) {
  const raw = formData.get(key);
  return raw === null ? undefined : String(raw);
}

export async function saveSettings(formData: FormData) {
  const owner = await requireOwner();
  if (!isSupabaseAdminConfigured) redirect("/admin/settings?error=supabase");

  const parsed = siteSettingsSchema.safeParse({
    title: value(formData, "title"),
    tagline: value(formData, "tagline"),
    donationNote: value(formData, "donationNote"),
    contactEmail: value(formData, "contactEmail"),
    socials: value(formData, "socials"),
  });
  if (!parsed.success) redirect("/admin/settings?error=invalid");

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("site_settings").upsert({
    id: 1,
    title: parsed.data.title,
    tagline: parsed.data.tagline,
    donation_note: parsed.data.donationNote ?? null,
    contact_email: parsed.data.contactEmail,
    socials: parsed.data.socials,
  });
  if (error) redirect("/admin/settings?error=save");

  await recordAudit({
    actor: owner.email,
    action: "update",
    entity: "site_settings",
    entityId: "1",
  });
  revalidatePath("/admin/settings");
  // The footer renders site settings on every page.
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}
