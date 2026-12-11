import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/feedback";
import { statusLabels, statusTones } from "@/lib/commission-status";
import { listCommissions } from "@/lib/commissions";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { formatDate } from "@/lib/utils";
import {
  commissionStatuses,
  type CommissionStatus,
} from "@/lib/validation/commission";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string; error?: string }>;

export default async function AdminCommissionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireOwner();
  const params = await searchParams;
  const status = commissionStatuses.find(
    (value) => value === params.status,
  ) as CommissionStatus | undefined;

  if (!isSupabaseAdminConfigured) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl">Commissions</h1>
        <Alert tone="warning" title="Supabase not configured">
          Add your Supabase service role key to manage commissions.
        </Alert>
      </div>
    );
  }

  const commissions = await listCommissions({ status });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl">Commissions</h1>
        <p className="mt-1 text-warmgray">
          The inbox. Reply, quote and update status here.
        </p>
      </header>

      {params.error ? (
        <Alert tone="error">Something went wrong. Please try again.</Alert>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/commissions"
          className={
            !status
              ? "rounded-pill bg-terracotta px-3 py-1.5 text-sm text-cream"
              : "rounded-pill bg-ink/5 px-3 py-1.5 text-sm text-warmgray"
          }
        >
          All
        </Link>
        {commissionStatuses.map((value) => (
          <Link
            key={value}
            href={`/admin/commissions?status=${value}`}
            className={
              status === value
                ? "rounded-pill bg-terracotta px-3 py-1.5 text-sm text-cream"
                : "rounded-pill bg-ink/5 px-3 py-1.5 text-sm text-warmgray"
            }
          >
            {statusLabels[value]}
          </Link>
        ))}
      </div>

      {commissions.length === 0 ? (
        <EmptyState
          title="No commissions here"
          description="New requests will appear in this inbox."
        />
      ) : (
        <ul className="space-y-3">
          {commissions.map((commission) => (
            <li key={commission.id}>
              <Link href={`/admin/commissions/${commission.id}`}>
                <Card className="flex flex-wrap items-center justify-between gap-3 p-5 transition-colors hover:border-terracotta/40">
                  <div>
                    <p className="font-medium">{commission.name}</p>
                    <p className="text-sm text-warmgray">
                      {commission.item_type} · {commission.email}
                    </p>
                    <p className="text-xs text-warmgray">
                      {formatDate(commission.created_at)}
                    </p>
                  </div>
                  <Badge tone={statusTones[commission.status]}>
                    {statusLabels[commission.status]}
                  </Badge>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
