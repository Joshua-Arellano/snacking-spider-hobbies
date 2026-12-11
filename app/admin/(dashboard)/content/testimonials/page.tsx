import { requireOwner } from "@/lib/auth";
import {
  deleteTestimonial,
  saveTestimonial,
} from "@/app/admin/(dashboard)/content/actions";
import {
  ContentAdmin,
  ContentAlerts,
} from "@/components/admin/content-admin";
import { Alert } from "@/components/ui/alert";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}) {
  await requireOwner();
  const params = await searchParams;
  if (!isSupabaseAdminConfigured) {
    return <Alert tone="warning">Supabase is not configured.</Alert>;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    return <Alert tone="error">Could not load this data. Check the Supabase connection.</Alert>;
  }


  return (
    <div className="space-y-4">
      <ContentAlerts {...params} />
      <ContentAdmin
        heading="Testimonials"
        description="Kind words from customers."
        rows={data ?? []}
        columns={["author"]}
        saveAction={saveTestimonial}
        deleteAction={deleteTestimonial}
        fields={[
          { name: "author", label: "Author", required: true },
          { name: "avatarUrl", label: "Avatar URL", type: "url", hint: "Supabase Storage or Shopify CDN URL, or a local /path." },
          {
            name: "quote",
            label: "Quote",
            type: "textarea",
            required: true,
            span: true,
          },
          { name: "published", label: "Published", type: "checkbox" },
        ]}
      />
    </div>
  );
}
