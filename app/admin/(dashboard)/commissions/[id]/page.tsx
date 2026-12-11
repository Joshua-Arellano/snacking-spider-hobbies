import { requireOwner } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  sendQuoteAction,
  updateStatusAction,
} from "@/app/admin/(dashboard)/commissions/actions";
import { CommissionChat } from "@/components/commissions/commission-chat";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/container";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { statusLabels, statusTones } from "@/lib/commission-status";
import {
  getCommission,
  getCommissionFiles,
  getCommissionMessages,
} from "@/lib/commissions";
import { shopifyEnv } from "@/lib/env";
import { getFileSignedUrl } from "@/lib/storage";
import { formatDate } from "@/lib/utils";
import { commissionStatuses } from "@/lib/validation/commission";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; quoted?: string; error?: string }>;
};

export default async function AdminCommissionDetailPage({
  params,
  searchParams,
}: Props) {
  await requireOwner();
  const { id } = await params;
  const flags = await searchParams;

  const commission = await getCommission(id);
  if (!commission) notFound();

  const [messages, files] = await Promise.all([
    getCommissionMessages(id),
    getCommissionFiles(id),
  ]);

  const signedFiles = await Promise.all(
    files.map(async (file) => ({
      ...file,
      url: await getFileSignedUrl(file.storage_path),
    })),
  );

  const details: { label: string; value: string | null }[] = [
    { label: "Email", value: commission.email },
    { label: "Item type", value: commission.item_type },
    { label: "Design", value: commission.character_or_design },
    { label: "Colours", value: commission.colors },
    { label: "Size", value: commission.size },
    { label: "Yarn", value: commission.yarn_preference },
    { label: "Budget", value: commission.budget },
    { label: "Deadline", value: commission.deadline },
  ];

  return (
    <div className="space-y-6">
      <nav className="text-sm text-warmgray">
        <Link href="/admin/commissions" className="hover:text-terracotta">
          ← Back to inbox
        </Link>
      </nav>

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">{commission.name}</h1>
          <p className="mt-1 text-sm text-warmgray">
            Submitted {formatDate(commission.created_at)}
          </p>
        </div>
        <Badge tone={statusTones[commission.status]}>
          {statusLabels[commission.status]}
        </Badge>
      </header>

      {flags.saved ? <Alert tone="success">Status updated.</Alert> : null}
      {flags.quoted ? <Alert tone="success">Quote sent.</Alert> : null}
      {flags.error ? (
        <Alert tone="error">
          {flags.error === "status"
            ? "That status change is not allowed. Move forward, decline before shipping, or reopen a declined request."
            : "Check the form and try again."}
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-serif text-xl">Brief</h2>
            <dl className="mt-4 space-y-2 text-sm">
              {details
                .filter((detail) => detail.value)
                .map((detail) => (
                  <div key={detail.label} className="flex gap-4">
                    <dt className="w-24 shrink-0 text-warmgray">
                      {detail.label}
                    </dt>
                    <dd>{detail.value}</dd>
                  </div>
                ))}
            </dl>
            <div className="mt-4 border-t border-ink/10 pt-4 text-sm">
              <p className="mb-1 text-warmgray">Notes</p>
              <p className="whitespace-pre-line">{commission.description}</p>
            </div>

            {signedFiles.length > 0 ? (
              <div className="mt-4 border-t border-ink/10 pt-4">
                <p className="mb-2 text-sm text-warmgray">References</p>
                <ul className="flex flex-wrap gap-2">
                  {signedFiles.map((file) => (
                    <li key={file.id}>
                      {file.url ? (
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-pill border border-ink/20 px-3 py-1 text-sm hover:bg-ink/5"
                        >
                          {file.filename}
                        </a>
                      ) : (
                        <span className="text-sm text-warmgray">
                          {file.filename}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Card>

          <CommissionChat
            endpoint={`/api/admin/commissions/${commission.id}/messages`}
            viewer="owner"
            initialMessages={messages.map((message) => ({
              id: message.id,
              sender: message.sender,
              body: message.body,
              created_at: message.created_at,
            }))}
          />
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-serif text-xl">Status</h2>
            <form action={updateStatusAction} className="mt-4 space-y-3">
              <input
                type="hidden"
                name="commissionId"
                value={commission.id}
              />
              <Field label="Set status" htmlFor="status">
                <Select id="status" name="status" defaultValue={commission.status}>
                  {commissionStatuses.map((value) => (
                    <option key={value} value={value}>
                      {statusLabels[value]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button type="submit" size="sm">
                Update status
              </Button>
            </form>
          </Card>

          <Card className="p-5">
            <h2 className="font-serif text-xl">Send a quote</h2>
            <form action={sendQuoteAction} className="mt-4 space-y-3">
              <input
                type="hidden"
                name="commissionId"
                value={commission.id}
              />
              <Field label="Amount (USD)" htmlFor="amount" required>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  min="1"
                  required
                />
              </Field>
              <Field label="Message" htmlFor="quote-message" required>
                <Textarea
                  id="quote-message"
                  name="message"
                  rows={4}
                  required
                  placeholder="Here's what I'm thinking…"
                />
              </Field>
              {shopifyEnv.depositVariantId ? (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="createDraftOrder" />
                  Create a deposit draft order and include the invoice link
                </label>
              ) : null}
              <Button type="submit" variant="accent" size="sm">
                Send quote
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
