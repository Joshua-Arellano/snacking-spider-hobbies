import { redirect } from "next/navigation";
import { adminEmails, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Owner = { id: string; email: string };

/** Returns the signed-in owner, or null when unauthenticated or not allow-listed. */
export async function getOwner(): Promise<Owner | null> {
  if (!isSupabaseConfigured || adminEmails.length === 0) return null;

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) return null;

    const email = user.email.toLowerCase();
    if (!adminEmails.includes(email)) return null;

    return { id: user.id, email };
  } catch {
    return null;
  }
}

export async function requireOwner(): Promise<Owner> {
  const owner = await getOwner();
  if (!owner) redirect("/admin/login");
  return owner;
}
