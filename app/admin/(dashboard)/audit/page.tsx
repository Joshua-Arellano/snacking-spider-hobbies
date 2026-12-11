import { requireOwner } from "@/lib/auth";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  await requireOwner();
  if (!isSupabaseAdminConfigured) {
    return <Alert tone="warning">Supabase is not configured.</Alert>;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    return <Alert tone="error">Could not load this data. Check the Supabase connection.</Alert>;
  }


  const entries = data ?? [];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl">Audit log</h1>
        <p className="mt-1 text-warmgray">
          A record of admin changes, most recent first.
        </p>
      </header>

      {entries.length === 0 ? (
        <EmptyState title="No activity yet" />
      ) : (
        <Card className="divide-y divide-ink/10">
          {entries.map((entry) => (
            <div key={entry.id} className="px-5 py-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">
                  {entry.action} · {entry.entity}
                </span>
                <span className="text-warmgray">
                  {formatDate(entry.created_at)}
                </span>
              </div>
              <p className="text-warmgray">
                {entry.actor}
                {entry.entity_id ? ` · ${entry.entity_id}` : ""}
              </p>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
