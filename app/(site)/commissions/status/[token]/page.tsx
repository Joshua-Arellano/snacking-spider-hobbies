import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AcceptQuoteButton } from "@/components/commissions/accept-quote-button";
import { CommissionChat } from "@/components/commissions/commission-chat";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import {
  getCommissionByToken,
  getCommissionFiles,
  getCommissionMessages,
} from "@/lib/commissions";
import {
  statusDescriptions,
  statusLabels,
  statusOrder,
  statusTones,
} from "@/lib/commission-status";
import { getFileSignedUrl } from "@/lib/storage";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Commission status",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

export default async function CommissionStatusPage({ params }: Props) {
  const { token } = await params;
  const commission = await getCommissionByToken(token);
  if (!commission) notFound();

  const [messages, files] = await Promise.all([
    getCommissionMessages(commission.id),
    getCommissionFiles(commission.id),
  ]);

  const signedFiles = await Promise.all(
    files.map(async (file) => ({
      ...file,
      url: await getFileSignedUrl(file.storage_path),
    })),
  );

  const currentIndex = statusOrder.indexOf(commission.status);

  const details: { label: string; value: string | null }[] = [
    { label: "Item type", value: commission.item_type },
    { label: "Design", value: commission.character_or_design },
    { label: "Colours", value: commission.colors },
    { label: "Size", value: commission.size },
    { label: "Yarn", value: commission.yarn_preference },
    { label: "Budget", value: commission.budget },
    { label: "Deadline", value: commission.deadline },
  ];

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <p className="text-sm text-warmgray">
        Request submitted {formatDate(commission.created_at)}
      </p>
      <h1 className="mt-2 text-4xl">Hi {commission.name}</h1>

      <div className="mt-4 flex items-center gap-3">
        <Badge tone={statusTones[commission.status]}>
          {statusLabels[commission.status]}
        </Badge>
        <p className="text-sm text-warmgray">
          {statusDescriptions[commission.status]}
        </p>
      </div>

      {commission.status !== "declined" ? (
        <ol className="mt-8 flex flex-wrap gap-2" aria-label="Progress">
          {statusOrder.map((status, index) => (
            <li
              key={status}
              aria-current={index === currentIndex ? "step" : undefined}
              className={
                index <= currentIndex
                  ? "rounded-pill bg-terracotta/15 px-3 py-1 text-xs font-medium text-terracotta-deep"
                  : "rounded-pill bg-ink/5 px-3 py-1 text-xs text-warmgray"
              }
            >
              <span className="sr-only">
                {index < currentIndex
                  ? "Completed: "
                  : index === currentIndex
                    ? "Current step: "
                    : "Upcoming: "}
              </span>
              {statusLabels[status]}
            </li>
          ))}
        </ol>
      ) : null}

      {commission.status === "quoted" ? (
        <div className="mt-8 rounded-card border border-mustard-dark/40 bg-mustard/15 p-5">
          <h2 className="font-serif text-xl">Your quote is ready</h2>
          <p className="mt-1 text-sm text-warmgray">
            Check your email for the full quote, or see the latest message
            below. Accept when you&apos;re happy and I&apos;ll get started.
          </p>
          <div className="mt-4">
            <AcceptQuoteButton token={token} />
          </div>
        </div>
      ) : null}

      <section className="mt-10">
        <h2 className="font-serif text-2xl">Your brief</h2>
        <dl className="mt-4 divide-y divide-ink/10 rounded-card border border-ink/10 bg-cream-light">
          {details
            .filter((detail) => detail.value)
            .map((detail) => (
              <div key={detail.label} className="flex gap-4 px-5 py-3 text-sm">
                <dt className="w-28 shrink-0 font-medium text-warmgray">
                  {detail.label}
                </dt>
                <dd className="whitespace-pre-line">{detail.value}</dd>
              </div>
            ))}
          <div className="px-5 py-3 text-sm">
            <dt className="mb-1 font-medium text-warmgray">Notes</dt>
            <dd className="whitespace-pre-line">{commission.description}</dd>
          </div>
        </dl>
      </section>

      {signedFiles.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-serif text-2xl">References</h2>
          <ul className="mt-3 flex flex-wrap gap-3">
            {signedFiles.map((file) => (
              <li key={file.id}>
                {file.url ? (
                  <a
                    href={file.url}
                    className="rounded-pill border border-ink/20 px-4 py-2 text-sm hover:bg-ink/5"
                  >
                    {file.filename}
                  </a>
                ) : (
                  <span className="text-sm text-warmgray">{file.filename}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10">
        <CommissionChat
          endpoint={`/api/commissions/${token}/messages`}
          viewer="client"
          initialMessages={messages.map((message) => ({
            id: message.id,
            sender: message.sender,
            body: message.body,
            created_at: message.created_at,
          }))}
        />
      </section>
    </Container>
  );
}
