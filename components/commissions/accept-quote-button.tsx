"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AcceptQuoteButton({ token }: { token: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function accept() {
    setBusy(true);
    setError(null);

    try {
      const response = await fetch(`/api/commissions/${token}/accept`, {
        method: "POST",
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; demo?: boolean; error?: string }
        | null;

      if (!response.ok || !data?.ok) {
        setError(data?.error ?? "Could not accept the quote.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not accept the quote. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {confirming ? (
        <div className="rounded-card border border-terracotta/30 bg-cream-light p-4">
          <p className="text-sm">
            Accepting confirms the quote and starts your commission. This cannot
            be undone from this page.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={accept}
              disabled={busy}
              className="rounded-pill bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-60"
            >
              {busy ? "Accepting…" : "Yes, accept the quote"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={busy}
              className="rounded-pill border border-ink/20 px-5 py-2.5 text-sm font-medium hover:bg-ink/5"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-pill bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream"
        >
          Accept the quote
        </button>
      )}
      <p aria-live="polite" className="mt-2 text-sm text-red-800">
        {error}
      </p>
    </div>
  );
}
