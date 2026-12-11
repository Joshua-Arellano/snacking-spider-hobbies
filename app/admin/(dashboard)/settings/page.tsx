import { requireOwner } from "@/lib/auth";
import { saveSettings } from "@/app/admin/(dashboard)/settings/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/container";
import { Field, Input, Textarea } from "@/components/ui/form";
import type { SiteSettings } from "@/lib/content/types";
import { defaultSiteSettings } from "@/lib/content";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireOwner();
  const params = await searchParams;
  if (!isSupabaseAdminConfigured) {
    return <Alert tone="warning">Supabase is not configured.</Alert>;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    return <Alert tone="error">Could not load settings. Check the Supabase connection.</Alert>;
  }
  const settings = (data as SiteSettings | null) ?? defaultSiteSettings();
  const socials =
    settings.socials && typeof settings.socials === "object"
      ? Object.entries(settings.socials as Record<string, string>)
          .map(([key, value]) => `${key}: ${value}`)
          .join("\n")
      : "";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl">Settings</h1>
        <p className="mt-1 text-warmgray">
          Site-wide content: title, tagline, donation note and socials.
        </p>
      </header>

      {params.saved ? <Alert tone="success">Settings saved.</Alert> : null}
      {params.error ? (
        <Alert tone="error">Could not save ({params.error}).</Alert>
      ) : null}
      {!data ? (
        <Alert tone="info">
          No settings row exists yet. These defaults will be saved as the first
          row.
        </Alert>
      ) : null}

      <Card className="p-5">
        <form action={saveSettings} className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Studio name"
            htmlFor="title"
            required
            hint="Shown in the header, footer and About page."
          >
            <Input id="title" name="title" defaultValue={settings.title} required />
          </Field>
          <Field label="Contact email" htmlFor="contactEmail" required>
            <Input
              id="contactEmail"
              name="contactEmail"
              type="email"
              defaultValue={settings.contact_email}
              required
            />
          </Field>
          <Field
            label="Tagline"
            htmlFor="tagline"
            required
            className="sm:col-span-2"
          >
            <Input
              id="tagline"
              name="tagline"
              defaultValue={settings.tagline}
              required
            />
          </Field>
          <Field
            label="Donation note"
            htmlFor="donationNote"
            className="sm:col-span-2"
          >
            <Textarea
              id="donationNote"
              name="donationNote"
              rows={3}
              defaultValue={settings.donation_note ?? ""}
            />
          </Field>
          <Field
            label="Socials"
            htmlFor="socials"
            hint="One per line, e.g. instagram: https://instagram.com/…"
            className="sm:col-span-2"
          >
            <Textarea id="socials" name="socials" rows={4} defaultValue={socials} />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit">Save settings</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
