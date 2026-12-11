import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/admin";

  // Resolve first, then compare origins: tab/newline tricks and protocol-relative
  // values are normalised by the URL parser before this check.
  const target = new URL(next, url.origin);
  const safeNext =
    target.origin === url.origin
      ? `${target.pathname}${target.search}${target.hash}`
      : "/admin";

  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        return NextResponse.redirect(
          new URL("/admin/login?error=link", url.origin),
        );
      }
    } catch {
      return NextResponse.redirect(
        new URL("/admin/login?error=link", url.origin),
      );
    }
  }

  return NextResponse.redirect(new URL(safeNext, url.origin));
}
