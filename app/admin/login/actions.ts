"use server";

import { headers } from "next/headers";
import { adminEmails, isSupabaseConfigured, siteUrl } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type LoginState = { error?: string; sent?: boolean };

export async function sendMagicLink(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (!isSupabaseConfigured) {
    return { error: "Supabase is not configured. See .env.example." };
  }

  if (adminEmails.length === 0) {
    return { error: "Admin sign-in is not configured. Set ADMIN_EMAILS." };
  }

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!email) return { error: "Enter your email address." };

  const headerList = await headers();
  const ip =
    headerList.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ??
    headerList.get("cf-connecting-ip") ??
    headerList.get("x-real-ip") ??
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const allowed =
    rateLimit(`login-ip:${ip}`, 5, 600_000).ok &&
    rateLimit(`login-email:${email}`, 3, 600_000).ok;
  if (!allowed) {
    return { error: "Too many attempts. Try again in a few minutes." };
  }

  // Unknown addresses get the same answer as known ones, so the form cannot
  // be used to check who is on the allowlist.
  if (!adminEmails.includes(email)) {
    return { sent: true };
  }

  const origin =
    siteUrl ??
    headerList.get("origin") ??
    "http://localhost:3000";

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${origin}/auth/callback?next=/admin`,
        shouldCreateUser: true,
      },
    });
    if (error) return { error: error.message };
  } catch {
    return { error: "Could not send the link. Please try again." };
  }

  return { sent: true };
}
