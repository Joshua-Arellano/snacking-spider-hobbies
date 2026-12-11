import { requireOwner } from "@/lib/auth";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { listSubscribers } from "@/lib/commissions";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  await requireOwner();
  if (!isSupabaseAdminConfigured) {
    return <Alert tone="warning">Supabase is not configured.</Alert>;
  }

  let subscribers: Awaited<ReturnType<typeof listSubscribers>> = [];
  let loadError = false;
  try {
    subscribers = await listSubscribers();
  } catch {
    loadError = true;
  }

  if (loadError) {
    return (
      <Alert tone="error">
        Could not load subscribers. Check the Supabase connection.
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Subscribers</h1>
          <p className="mt-1 text-warmgray">
            {subscribers.length} people on the newsletter list.
          </p>
        </div>
        <a
          href="/api/admin/subscribers/export"
          className="rounded-pill bg-mustard px-4 py-2 text-sm font-semibold text-ink hover:bg-mustard-dark"
        >
          Export CSV
        </a>
      </header>

      {subscribers.length === 0 ? (
        <EmptyState
          title="No subscribers yet"
          description="Sign-ups from the footer and home page will appear here."
        />
      ) : (
        <Card className="divide-y divide-ink/10">
          {subscribers.map((subscriber) => (
            <div
              key={subscriber.id}
              className="flex items-center justify-between px-5 py-3 text-sm"
            >
              <span>{subscriber.email}</span>
              <span className="text-warmgray">
                {formatDate(subscriber.created_at)}
              </span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
