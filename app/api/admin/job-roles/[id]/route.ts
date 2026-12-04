import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { jobRoleSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = jobRoleSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid job role update." }, { status: 400 });
  }

  const d = parsed.data;
  const updates: Record<string, unknown> = {};
  if (d.title !== undefined) updates.title = d.title;
  if (d.description !== undefined) updates.description = d.description;
  if (d.requiredSkills !== undefined) updates.required_skills = d.requiredSkills;
  if (d.languages !== undefined) updates.languages = d.languages;
  if (d.domain !== undefined) updates.domain = d.domain;
  if (d.ratersNeeded !== undefined) updates.raters_needed = d.ratersNeeded;
  if (d.payRate !== undefined) updates.pay_rate = d.payRate;
  if (d.duration !== undefined) updates.duration = d.duration;
  if (d.deadline !== undefined) updates.deadline = d.deadline || null;
  if (d.status !== undefined) updates.status = d.status;

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("job_roles")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ message: "Job role not found." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: "JOB_ROLE_UPDATED",
    entityType: "job_role",
    entityId: id,
    details: updates,
  });

  return NextResponse.json({ ok: true, jobRole: data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id } = await params;
  const db = getSupabaseAdmin();
  const { error } = await db.from("job_roles").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ message: "Could not delete job role." }, { status: 500 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: "JOB_ROLE_DELETED",
    entityType: "job_role",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
