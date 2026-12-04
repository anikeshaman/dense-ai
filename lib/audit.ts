import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function recordAuditLog({
  actorId,
  action,
  entityType,
  entityId,
  details = {},
}: {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown>;
}) {
  try {
    const db = getSupabaseAdmin();
    await db.from("audit_logs").insert({
      actor_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
    });
  } catch (err) {
    console.error("Audit log error:", err);
  }
}
