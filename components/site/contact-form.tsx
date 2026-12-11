"use client";

import { useState } from "react";
import { Turnstile } from "@/components/site/turnstile";

const FIELD =
  "w-full rounded-xl border border-ink/60 bg-cream px-3 py-2 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/30";

export function ContactForm() {
  const [token, setToken] = useState("");
  const [challengeKey, setChallengeKey] = useState(0);
  const [status, setStatus] = useState<
    { kind: "idle" } | { kind: "busy" } | { kind: "done"; message: string } | { kind: "error"; message: string }
  >({ kind: "idle" });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus({ kind: "busy" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          company: data.get("company"),
          turnstileToken: token,
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        demo?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setStatus({
          kind: "error",
          message: payload.error ?? "Could not send your message.",
        });
        return;
      }

      setStatus({
        kind: "done",
        message: payload.demo
          ? (payload as { message?: string }).message ??
            "Demo mode: email is not connected, so nothing was sent."
          : "Message sent. I'll reply as soon as I can.",
      });
      form.reset();
      setToken("");
      setChallengeKey((value) => value + 1);
    } catch {
      setStatus({
        kind: "error",
        message: "Could not send your message. Please try again.",
      });
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className="text-sm font-medium">
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            className={FIELD}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className={FIELD}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          className={FIELD}
        />
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <Turnstile key={challengeKey} onToken={setToken} />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status.kind === "busy"}
          className="rounded-pill bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-60"
        >
          {status.kind === "busy" ? "Sending…" : "Send message"}
        </button>
        <p
          aria-live="polite"
          className={
            status.kind === "error"
              ? "text-sm text-red-800"
              : "text-sm text-warmgray"
          }
        >
          {status.kind === "done" || status.kind === "error"
            ? status.message
            : null}
        </p>
      </div>
    </form>
  );
}
