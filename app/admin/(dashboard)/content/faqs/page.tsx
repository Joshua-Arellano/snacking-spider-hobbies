import { requireOwner } from "@/lib/auth";
import {
  deleteFaq,
  saveFaq,
} from "@/app/admin/(dashboard)/content/actions";
import {
  ContentAdmin,
  ContentAlerts,
} from "@/components/admin/content-admin";
import { Alert } from "@/components/ui/alert";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage({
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
    .from("faqs")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) {
    return <Alert tone="error">Could not load this data. Check the Supabase connection.</Alert>;
  }


  return (
    <div className="space-y-4">
      <ContentAlerts {...params} />
      <ContentAdmin
        heading="FAQ"
        description="Frequently asked questions."
        rows={data ?? []}
        columns={["question"]}
        saveAction={saveFaq}
        deleteAction={deleteFaq}
        fields={[
          { name: "question", label: "Question", required: true, span: true },
          {
            name: "answer",
            label: "Answer",
            type: "textarea",
            required: true,
            span: true,
          },
          { name: "sortOrder", label: "Sort order", type: "number" },
        ]}
      />
    </div>
  );
}
