import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type AuditEntry = {
  actor: string;
  action: string;
  entity: string;
  entityId?: string;
  detail?: Record<string, unknown>;
};

/** Best effort: a failed audit write must never break the action it records. */
export async function recordAudit(entry: AuditEntry): Promise<void> {
  if (!isSupabaseAdminConfigured) return;

  try {
    const { error } = await createSupabaseAdminClient()
      .from("audit_log")
      .insert({
        actor: entry.actor,
        action: entry.action,
        entity: entry.entity,
        entity_id: entry.entityId ?? null,
        detail: entry.detail ?? null,
      });
    if (error) console.error("audit log write failed:", error);
  } catch (error) {
    console.error("audit log write failed:", error);
  }
}
