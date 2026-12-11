import { turnstileEnv } from "@/lib/env";

const VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Verifies a Turnstile token. With neither key set the check is skipped for
 * demo mode; a partial configuration fails closed.
 */
export async function verifyTurnstile(
  token: string | undefined,
  ip?: string,
): Promise<boolean> {
  // Neither key set: demo mode, nothing to verify.
  if (!turnstileEnv.siteKey && !turnstileEnv.secretKey) return true;

  // A widget without a secret is a misconfiguration; fail closed so a
  // half-configured deployment is not silently unprotected.
  if (!turnstileEnv.siteKey || !turnstileEnv.secretKey) return false;
  if (!token) return false;

  try {
    const body = new URLSearchParams({
      secret: turnstileEnv.secretKey!,
      response: token,
    });
    if (ip && ip !== "unknown") body.set("remoteip", ip);

    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      cache: "no-store",
    });
    if (!response.ok) return false;

    const data = (await response.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
