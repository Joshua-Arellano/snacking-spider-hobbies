import { randomBytes } from "node:crypto";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  CommissionInput,
  CommissionStatus,
} from "@/lib/validation/commission";

export type Commission = {
  id: string;
  public_token: string;
  name: string;
  email: string;
  item_type: string;
  character_or_design: string;
  colors: string | null;
  size: string | null;
  yarn_preference: string | null;
  budget: string | null;
  deadline: string | null;
  description: string;
  status: CommissionStatus;
  created_at: string;
  updated_at: string;
};

export type CommissionMessage = {
  id: string;
  commission_id: string;
  sender: "owner" | "client";
  body: string;
  read_by_owner: boolean;
  read_by_client: boolean;
  created_at: string;
};

export type CommissionFile = {
  id: string;
  commission_id: string;
  storage_path: string;
  filename: string;
  created_at: string;
};

export type Subscriber = {
  id: string;
  email: string;
  created_at: string;
};

function client() {
  return createSupabaseAdminClient();
}

function token(): string {
  return randomBytes(24).toString("base64url");
}

export async function createCommission(
  input: CommissionInput,
): Promise<Commission> {
  const { data, error } = await client()
    .from("commissions")
    .insert({
      public_token: token(),
      name: input.name,
      email: input.email,
      item_type: input.itemType,
      character_or_design: input.characterOrDesign,
      colors: input.colors ?? null,
      size: input.size ?? null,
      yarn_preference: input.yarnPreference ?? null,
      budget: input.budget ?? null,
      deadline: input.deadline ?? null,
      description: input.description,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not save the commission.");
  }
  return data as Commission;
}

export async function getCommission(id: string): Promise<Commission | null> {
  if (!isSupabaseAdminConfigured) return null;

  const { data } = await client()
    .from("commissions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return (data as Commission | null) ?? null;
}

export async function getCommissionByToken(
  publicToken: string,
): Promise<Commission | null> {
  if (!isSupabaseAdminConfigured) return null;

  const { data } = await client()
    .from("commissions")
    .select("*")
    .eq("public_token", publicToken)
    .maybeSingle();

  return (data as Commission | null) ?? null;
}

export async function listCommissions(
  options: { status?: CommissionStatus } = {},
): Promise<Commission[]> {
  if (!isSupabaseAdminConfigured) return [];

  let query = client()
    .from("commissions")
    .select("*")
    .order("created_at", { ascending: false });

  if (options.status) query = query.eq("status", options.status);

  const { data } = await query;
  return (data as Commission[] | null) ?? [];
}

export async function updateCommissionStatus(
  id: string,
  status: CommissionStatus,
): Promise<boolean> {
  const { error } = await client()
    .from("commissions")
    .update({ status })
    .eq("id", id);

  return !error;
}

export async function getCommissionMessages(
  commissionId: string,
): Promise<CommissionMessage[]> {
  if (!isSupabaseAdminConfigured) return [];

  const { data } = await client()
    .from("commission_messages")
    .select("*")
    .eq("commission_id", commissionId)
    .order("created_at", { ascending: true });

  return (data as CommissionMessage[] | null) ?? [];
}

export async function addCommissionMessage(
  commissionId: string,
  sender: "owner" | "client",
  body: string,
): Promise<CommissionMessage> {
  const { data, error } = await client()
    .from("commission_messages")
    .insert({ commission_id: commissionId, sender, body })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not save the message.");
  }
  return data as CommissionMessage;
}

export async function markMessagesRead(
  commissionId: string,
  reader: "owner" | "client",
): Promise<void> {
  if (!isSupabaseAdminConfigured) return;

  await client()
    .from("commission_messages")
    .update(reader === "owner" ? { read_by_owner: true } : { read_by_client: true })
    .eq("commission_id", commissionId)
    .eq("sender", reader === "owner" ? "client" : "owner");
}

export async function countUnreadMessages(): Promise<number> {
  if (!isSupabaseAdminConfigured) return 0;

  const { count } = await client()
    .from("commission_messages")
    .select("id", { count: "exact", head: true })
    .eq("sender", "client")
    .eq("read_by_owner", false);

  return count ?? 0;
}

export async function commissionStats(): Promise<{ open: number }> {
  if (!isSupabaseAdminConfigured) return { open: 0 };

  const { data } = await client().from("commissions").select("status");
  const rows = (data as { status: CommissionStatus }[] | null) ?? [];
  const open = rows.filter(
    (row) => row.status !== "completed" && row.status !== "declined",
  ).length;

  return { open };
}

export async function getCommissionFiles(
  commissionId: string,
): Promise<CommissionFile[]> {
  if (!isSupabaseAdminConfigured) return [];

  const { data } = await client()
    .from("commission_files")
    .select("*")
    .eq("commission_id", commissionId)
    .order("created_at", { ascending: true });

  return (data as CommissionFile[] | null) ?? [];
}

export async function addCommissionFile(input: {
  commissionId: string;
  storagePath: string;
  filename: string;
}): Promise<void> {
  const { error } = await client().from("commission_files").insert({
    commission_id: input.commissionId,
    storage_path: input.storagePath,
    filename: input.filename,
  });

  if (error) throw new Error(error.message);
}

export async function listSubscribers(): Promise<Subscriber[]> {
  if (!isSupabaseAdminConfigured) return [];

  const { data, error } = await client()
    .from("subscribers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as Subscriber[] | null) ?? [];
}

export async function addSubscriber(email: string): Promise<boolean> {
  const { data, error } = await client()
    .from("subscribers")
    .upsert(
      { email },
      { onConflict: "email", ignoreDuplicates: true },
    )
    .select("id");

  if (error) throw new Error(error.message);
  return (data?.length ?? 0) > 0;
}
