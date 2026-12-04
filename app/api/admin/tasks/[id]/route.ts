import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { createNotification } from "@/lib/notifications";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

const reviewTaskSchema = z.object({
  qualityScore: z.coerce.number().min(0).max(100),
  reviewerFeedback: z.string().trim().max(2000).default(""),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = reviewTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Enter a quality score between 0 and 100." },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  const { data: task, error } = await db
    .from("tasks")
    .update({
      status: "REVIEWED",
      quality_score: parsed.data.qualityScore,
      reviewer_feedback: parsed.data.reviewerFeedback,
      reviewed_at: new Date().toISOString(),
      reviewed_by: auth.user.id,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !task) {
    return NextResponse.json({ message: "Task not found." }, { status: 404 });
  }

  // Recompute rater's average quality score across reviewed tasks
  const { data: scoredTasks } = await db
    .from("tasks")
    .select("quality_score")
    .eq("rater_id", task.rater_id)
    .eq("status", "REVIEWED")
    .not("quality_score", "is", null);

  if (scoredTasks && scoredTasks.length > 0) {
    const avg =
      scoredTasks.reduce((s, r) => s + Number(r.quality_score || 0), 0) /
      scoredTasks.length;
    await db
      .from("rater_profiles")
      .update({
        quality_score: Number(avg.toFixed(2)),
        accuracy_score: Number(avg.toFixed(2)),
      })
      .eq("user_id", task.rater_id);
  }

  await Promise.all([
    createNotification({
      userId: task.rater_id,
      type: "TASK_REVIEWED",
      title: "Task Reviewed",
      message: `"${task.title}" received a quality score of ${parsed.data.qualityScore}%.`,
      link: "/rater/dashboard?section=performance",
    }),
    recordAuditLog({
      actorId: auth.user.id,
      action: "TASK_REVIEWED",
      entityType: "task",
      entityId: id,
      details: {
        qualityScore: parsed.data.qualityScore,
        raterId: task.rater_id,
      },
    }),
  ]);

  return NextResponse.json({ ok: true, task });
}
