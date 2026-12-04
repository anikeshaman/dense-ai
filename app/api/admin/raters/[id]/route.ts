import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";

export const runtime = "nodejs";

const actionSchema = z.object({
  action: z.enum(["SUSPEND", "REACTIVATE"]),
  reason: z.string().trim().max(500).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id: userId } = await params;
  const body = await request.json().catch(() => null);
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid action." }, { status: 400 });
  }

  const db = getSupabaseAdmin();
  const { data: target } = await db
    .from("users")
    .select("id, email, full_name, role")
    .eq("id", userId)
    .eq("role", "RATER")
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ message: "Rater not found." }, { status: 404 });
  }

  const isSuspended = parsed.data.action === "SUSPEND";
  const { error } = await db
    .from("users")
    .update({
      is_suspended: isSuspended,
      suspended_reason: isSuspended ? parsed.data.reason || "Suspended by admin" : null,
    })
    .eq("id", userId);

  if (error) {
    return NextResponse.json({ message: "Could not update rater." }, { status: 500 });
  }

  await Promise.all([
    createNotification({
      userId,
      type: isSuspended ? "ACCOUNT_SUSPENDED" : "ACCOUNT_REACTIVATED",
      title: isSuspended ? "Account Suspended" : "Account Reactivated",
      message: isSuspended
        ? parsed.data.reason || "Your account was suspended by an administrator."
        : "Your Dense AI rater account has been reactivated.",
    }),
    recordAuditLog({
      actorId: auth.user.id,
      action: `RATER_${parsed.data.action}`,
      entityType: "user",
      entityId: userId,
      details: { email: target.email, reason: parsed.data.reason || null },
    }),
  ]);

  return NextResponse.json({ ok: true, isSuspended });
}
