"use client";

import { useActionState } from "react";
import { sendMagicLink, type LoginState } from "@/app/admin/login/actions";
import { Alert } from "@/components/ui/alert";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    sendMagicLink,
    {},
  );

  if (!configured) {
    return (
      <Alert tone="warning" title="Supabase is not configured">
        Add <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
        <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and{" "}
        <code>ADMIN_EMAILS</code> to sign in.
      </Alert>
    );
  }

  if (state.sent) {
    return (
      <Alert tone="success" title="Check your email">
        If that address is on the list, a sign-in link is on its way.
      </Alert>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="admin-email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className="w-full rounded-xl border border-ink/60 bg-cream px-3 py-2 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/30"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-pill bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send magic link"}
      </button>

      {state.error ? (
        <p role="alert" className="text-sm text-red-800">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
