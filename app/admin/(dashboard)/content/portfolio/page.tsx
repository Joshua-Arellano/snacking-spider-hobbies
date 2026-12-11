import { requireOwner } from "@/lib/auth";
import {
  deletePortfolioProject,
  savePortfolioProject,
} from "@/app/admin/(dashboard)/content/actions";
import {
  ContentAdmin,
  ContentAlerts,
} from "@/components/admin/content-admin";
import { Alert } from "@/components/ui/alert";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminPortfolioPage({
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
    .from("portfolio_projects")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    return <Alert tone="error">Could not load this data. Check the Supabase connection.</Alert>;
  }


  return (
    <div className="space-y-4">
      <ContentAlerts {...params} />
      <ContentAdmin
        heading="Portfolio"
        description="Case studies shown on the portfolio page."
        rows={data ?? []}
        columns={["title", "slug"]}
        saveAction={savePortfolioProject}
        deleteAction={deletePortfolioProject}
        fields={[
          { name: "title", label: "Title", required: true },
          {
            name: "slug",
            label: "Slug",
            required: true,
            hint: "lowercase-with-hyphens",
          },
          { name: "summary", label: "Summary", required: true, span: true },
          {
            name: "coverImage",
            label: "Cover image URL",
            type: "url",
            span: true,
            hint: "Supabase Storage or Shopify CDN URL, or a local /path.",
          },
          { name: "tags", label: "Tags", hint: "Comma separated" },
          {
            name: "body",
            label: "Body (Markdown)",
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
