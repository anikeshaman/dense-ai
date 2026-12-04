import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiApprovedRater } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const schema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "SUBMITTED"]),
  submissionNotes: z.string().trim().max(4000).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid task update." },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  const { data: existing } = await db
    .from("tasks")
    .select("id, status, rater_id")
    .eq("id", id)
    .eq("rater_id", auth.user.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ message: "Task not found." }, { status: 404 });
  }

  if (existing.status === "REVIEWED") {
    return NextResponse.json(
      { message: "Reviewed tasks cannot be modified." },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {
    status: parsed.data.status,
  };
  if (parsed.data.submissionNotes !== undefined) {
    updates.submission_notes = parsed.data.submissionNotes;
  }
  if (parsed.data.status === "SUBMITTED") {
    updates.submitted_at = new Date().toISOString();
  }

  const { data, error } = await db
    .from("tasks")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { message: "Could not update task." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, task: data });
}
