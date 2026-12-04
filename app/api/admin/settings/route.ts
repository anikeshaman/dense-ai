import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getAdminNotifyEmail } from "@/lib/email";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

const schema = z.object({
  adminNotifyEmail: z.string().trim().email("Enter a valid email address.").max(254),
});

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const effectiveEmail = await getAdminNotifyEmail();
  const db = getSupabaseAdmin();
  const { data } = await db
    .from("app_settings")
    .select("value")
    .eq("key", "admin_notify_email")
    .maybeSingle();

  const savedEmail = (data?.value as { email?: string } | null)?.email || "";

  return NextResponse.json({
    adminNotifyEmail: savedEmail || effectiveEmail,
    envOverride: process.env.ADMIN_NOTIFY_EMAIL || null,
  });
}

export async function PUT(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid email." },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  const { error } = await db.from("app_settings").upsert(
    {
      key: "admin_notify_email",
      value: { email: parsed.data.adminNotifyEmail.toLowerCase() },
      updated_by: auth.user.id,
    },
    { onConflict: "key" }
  );

  if (error) {
    return NextResponse.json(
      { message: "Could not save settings." },
      { status: 500 }
    );
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: "ADMIN_SETTINGS_UPDATED",
    entityType: "app_settings",
    entityId: "admin_notify_email",
    details: { email: parsed.data.adminNotifyEmail.toLowerCase() },
  });

  return NextResponse.json({ ok: true });
}
