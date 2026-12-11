"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Turnstile } from "@/components/site/turnstile";

const FIELD =
  "w-full rounded-xl border border-ink/60 bg-cream px-3 py-2 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/30";
const LABEL = "block text-sm font-medium";

type Result =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "done"; demo: boolean; message: string; statusUrl?: string }
  | { kind: "error"; message: string };

export function CommissionWizard() {
  const formRef = useRef<HTMLFormElement>(null);
  const [token, setToken] = useState("");
  const [challengeKey, setChallengeKey] = useState(0);
  const [result, setResult] = useState<Result>({ kind: "idle" });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const files = data
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (files.some((file) => file.size > 8 * 1024 * 1024)) {
      setResult({
        kind: "error",
        message: "Each reference image must be 8 MB or smaller.",
      });
      return;
    }

    data.set("turnstileToken", token);
    setResult({ kind: "busy" });

    try {
      const response = await fetch("/api/commissions", {
        method: "POST",
        body: data,
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        demo?: boolean;
        message?: string;
        error?: string;
        statusUrl?: string;
      };

      if (!response.ok || !payload.ok) {
        setResult({
          kind: "error",
          message: payload.error ?? "Could not send the request.",
        });
        return;
      }

      setResult({
        kind: "done",
        demo: Boolean(payload.demo),
        message:
          payload.message ??
          "Request sent. Check your email for the link to your commission.",
        statusUrl: payload.statusUrl,
      });
      formRef.current?.reset();
      setToken("");
      setChallengeKey((value) => value + 1);
    } catch {
      setResult({
        kind: "error",
        message: "Could not send the request. Please try again.",
      });
    }
  }

  if (result.kind === "done") {
    return (
      <div className="rounded-card border border-emerald-700/20 bg-emerald-600/10 p-6">
        <h2 className="font-serif text-2xl">Request received</h2>
        <p className="mt-2 text-sm text-warmgray">{result.message}</p>
        {result.statusUrl ? (
          <Link
            href={result.statusUrl}
            className="mt-4 inline-block rounded-pill bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream"
          >
            Follow your commission
          </Link>
        ) : null}
        <button
          type="button"
          onClick={() => setResult({ kind: "idle" })}
          className="mt-4 block text-sm text-warmgray underline underline-offset-2"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-8">
      <fieldset className="space-y-4">
        <legend className="font-serif text-xl">About you</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="commission-name" className={LABEL}>
              Your name
            </label>
            <input
              id="commission-name"
              name="name"
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
              className={FIELD}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="commission-email" className={LABEL}>
              Email
            </label>
            <input
              id="commission-email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              className={FIELD}
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-serif text-xl">The piece</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="commission-type" className={LABEL}>
              What is it?
            </label>
            <select
              id="commission-type"
              name="itemType"
              required
              className={FIELD}
              defaultValue=""
            >
              <option value="" disabled>
                Choose one
              </option>
              <option>Amigurumi / plushie</option>
              <option>Wearable</option>
              <option>Home decor</option>
              <option>Blanket</option>
              <option>Pattern</option>
              <option>Something else</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="commission-size" className={LABEL}>
              Size (optional)
            </label>
            <input
              id="commission-size"
              name="size"
              maxLength={120}
              placeholder="e.g. 20cm tall"
              className={FIELD}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="commission-design" className={LABEL}>
            Character or design
          </label>
          <input
            id="commission-design"
            name="characterOrDesign"
            required
            minLength={2}
            maxLength={500}
            placeholder="A round frog in a tiny raincoat"
            className={FIELD}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="commission-description" className={LABEL}>
            Tell me more
          </label>
          <textarea
            id="commission-description"
            name="description"
            required
            minLength={20}
            maxLength={5000}
            rows={5}
            placeholder="What is it for? Any details that matter? Reference links are welcome."
            className={FIELD}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="commission-colors" className={LABEL}>
              Colours (optional)
            </label>
            <input
              id="commission-colors"
              name="colors"
              maxLength={300}
              placeholder="Mustard, cream, a little rust"
              className={FIELD}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="commission-yarn" className={LABEL}>
              Yarn preference (optional)
            </label>
            <input
              id="commission-yarn"
              name="yarnPreference"
              maxLength={300}
              placeholder="Cotton, no wool, machine washable…"
              className={FIELD}
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-serif text-xl">Timing and budget</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="commission-budget" className={LABEL}>
              Budget (optional)
            </label>
            <input
              id="commission-budget"
              name="budget"
              maxLength={120}
              placeholder="$50–$100"
              className={FIELD}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="commission-deadline" className={LABEL}>
              Deadline (optional)
            </label>
            <input
              id="commission-deadline"
              name="deadline"
              maxLength={120}
              placeholder="Before 14 February"
              className={FIELD}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="commission-files" className={LABEL}>
            Reference images (optional)
          </label>
          <input
            id="commission-files"
            name="files"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            multiple
            className="block w-full text-sm text-warmgray file:mr-3 file:rounded-pill file:border-0 file:bg-ink/5 file:px-4 file:py-2 file:text-sm file:font-medium"
          />
          <p className="text-xs text-warmgray">
            Up to 8 MB each. JPEG, PNG, WebP, GIF or AVIF. Hosts with a smaller
            request limit (Vercel defaults to 4.5 MB) need smaller files or a
            raised limit.
          </p>
        </div>
      </fieldset>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="commission-company">Company</label>
        <input
          id="commission-company"
          name="company"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <Turnstile key={challengeKey} onToken={setToken} />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={result.kind === "busy"}
          className="rounded-pill bg-terracotta px-6 py-3 text-sm font-semibold text-cream disabled:opacity-60"
        >
          {result.kind === "busy" ? "Sending…" : "Send my request"}
        </button>
        <p aria-live="polite" className="text-sm text-red-800">
          {result.kind === "error" ? result.message : null}
        </p>
      </div>
    </form>
  );
}
