import { NextResponse } from "next/server";
import { requireApiApprovedRater } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const { id } = await params;
  const db = getSupabaseAdmin();

  const { data: project, error } = await db
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !project) {
    return NextResponse.json({ message: "Project not found." }, { status: 404 });
  }

  const { data: application } = await db
    .from("project_applications")
    .select("id, status, note, created_at")
    .eq("project_id", id)
    .eq("rater_id", auth.user.id)
    .maybeSingle();

  return NextResponse.json({ project, application });
}
