import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiApprovedRater } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { notifyAllAdmins } from "@/lib/notifications";

export const runtime = "nodejs";

const applySchema = z.object({
  note: z.string().trim().max(1500).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const { id: projectId } = await params;
  const body = await request.json().catch(() => ({}));
  const parsed = applySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid note." }, { status: 400 });
  }

  const db = getSupabaseAdmin();
  const { data: project } = await db
    .from("projects")
    .select("id, title, status")
    .eq("id", projectId)
    .maybeSingle();

  if (!project || project.status !== "ACTIVE") {
    return NextResponse.json(
      { message: "This project is not open for applications." },
      { status: 404 }
    );
  }

  const { data: existing } = await db
    .from("project_applications")
    .select("id")
    .eq("project_id", projectId)
    .eq("rater_id", auth.user.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { message: "You have already applied to this project." },
      { status: 409 }
    );
  }

  const { data: inserted, error } = await db
    .from("project_applications")
    .insert({
      project_id: projectId,
      rater_id: auth.user.id,
      note: parsed.data.note || null,
      status: "APPLIED",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { message: "Could not submit application." },
      { status: 500 }
    );
  }

  await notifyAllAdmins({
    type: "PROJECT_APPLICATION",
    title: "New Project Application",
    message: `${auth.user.fullName} applied for "${project.title}".`,
    link: `/admin?section=applicants&projectId=${projectId}`,
  });

  return NextResponse.json({ ok: true, application: inserted });
}
