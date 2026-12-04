import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { projectSchema } from "@/lib/validation";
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
  const parsed = projectSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid project update." }, { status: 400 });
  }

  const d = parsed.data;
  const updates: Record<string, unknown> = {};
  if (d.jobRoleId !== undefined) updates.job_role_id = d.jobRoleId || null;
  if (d.title !== undefined) updates.title = d.title;
  if (d.description !== undefined) updates.description = d.description;
  if (d.domain !== undefined) updates.domain = d.domain;
  if (d.requiredSkills !== undefined) updates.required_skills = d.requiredSkills;
  if (d.languages !== undefined) updates.languages = d.languages;
  if (d.payRate !== undefined) updates.pay_rate = d.payRate;
  if (d.duration !== undefined) updates.duration = d.duration;
  if (d.deadline !== undefined) updates.deadline = d.deadline || null;
  if (d.status !== undefined) updates.status = d.status;

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("projects")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ message: "Project not found." }, { status: 404 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: "PROJECT_UPDATED",
    entityType: "project",
    entityId: id,
    details: updates,
  });

  return NextResponse.json({ ok: true, project: data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id } = await params;
  const db = getSupabaseAdmin();
  const { error } = await db.from("projects").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ message: "Could not delete project." }, { status: 500 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: "PROJECT_DELETED",
    entityType: "project",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
