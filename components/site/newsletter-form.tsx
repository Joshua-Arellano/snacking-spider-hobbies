"use client";

import { useState } from "react";
import { Turnstile } from "@/components/site/turnstile";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [challengeKey, setChallengeKey] = useState(0);
  const [status, setStatus] = useState<
    { kind: "idle" } | { kind: "busy" } | { kind: "done"; message: string } | { kind: "error"; message: string }
  >({ kind: "idle" });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ kind: "busy" });

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, turnstileToken: token }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        demo?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setStatus({ kind: "error", message: data.error ?? "Could not subscribe." });
        return;
      }

      setStatus({
        kind: "done",
        message: data.demo
          ? "Demo mode: connect Supabase and email to collect sign-ups."
          : "You're on the list. Check your inbox for a hello.",
      });
      setEmail("");
      setToken("");
      setChallengeKey((value) => value + 1);
    } catch {
      setStatus({ kind: "error", message: "Could not subscribe. Try again." });
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-pill border border-ink/60 bg-cream px-4 py-2 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/30"
        />
        <button
          type="submit"
          disabled={status.kind === "busy"}
          className="rounded-pill bg-ink px-5 py-2 text-sm font-semibold text-cream disabled:opacity-60"
        >
          {status.kind === "busy" ? "Joining…" : "Join"}
        </button>
      </div>
      <Turnstile key={challengeKey} onToken={setToken} />
      <p
        aria-live="polite"
        className={
          status.kind === "error"
            ? "text-sm text-red-800"
            : "text-sm text-warmgray"
        }
      >
        {status.kind === "done" || status.kind === "error" ? status.message : null}
      </p>
    </form>
  );
}
