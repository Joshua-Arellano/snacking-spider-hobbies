import { requireOwner } from "@/lib/auth";
import {
  deleteGalleryItem,
  saveGalleryItem,
} from "@/app/admin/(dashboard)/content/actions";
import {
  ContentAdmin,
  ContentAlerts,
} from "@/components/admin/content-admin";
import { Alert } from "@/components/ui/alert";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage({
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
    .from("gallery_items")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) {
    return <Alert tone="error">Could not load this data. Check the Supabase connection.</Alert>;
  }


  return (
    <div className="space-y-4">
      <ContentAlerts {...params} />
      <ContentAdmin
        heading="Gallery"
        description="Images shown in the public gallery."
        rows={data ?? []}
        columns={["title", "tags"]}
        saveAction={saveGalleryItem}
        deleteAction={deleteGalleryItem}
        fields={[
          { name: "title", label: "Title", required: true },
          {
            name: "imageUrl",
            label: "Image URL",
            type: "url",
            required: true,
            hint: "/placeholders/photo.svg, or an https URL from Supabase Storage or the Shopify CDN.",
          },
          {
            name: "tags",
            label: "Tags",
            hint: "Comma separated",
            placeholder: "Amigurumi, Autumn",
          },
          { name: "sortOrder", label: "Sort order", type: "number" },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            span: true,
          },
          { name: "published", label: "Published", type: "checkbox" },
        ]}
      />
    </div>
  );
}
