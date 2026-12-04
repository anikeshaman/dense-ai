import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { paginationSchema } from "@/lib/validation";
import { createNotification } from "@/lib/notifications";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

const createTaskSchema = z.object({
  projectId: z.string().uuid(),
  raterId: z.string().uuid(),
  title: z.string().trim().min(3).max(200),
  instructions: z.string().trim().max(4000).default(""),
  dueDate: z.string().trim().nullable().optional(),
});

export async function GET(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const url = new URL(request.url);
  const { page, pageSize, from, to } = paginationSchema(url.searchParams);
  const status = url.searchParams.get("status")?.trim() || "";
  const projectId = url.searchParams.get("projectId")?.trim() || "";

  const db = getSupabaseAdmin();
  let query = db
    .from("tasks")
    .select(
      "*, project:projects(id, title), rater:users!tasks_rater_id_fkey(id, full_name, email)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (status && status !== "ALL") query = query.eq("status", status);
  if (projectId) query = query.eq("project_id", projectId);

  const { data, count, error } = await query.range(from, to);
  if (error) {
    return NextResponse.json({ message: "Could not load tasks." }, { status: 500 });
  }

  const total = count || 0;
  return NextResponse.json({
    items: (data || []).map((t) => ({
      ...t,
      project: Array.isArray(t.project) ? t.project[0] : t.project,
      rater: Array.isArray(t.rater) ? t.rater[0] : t.rater,
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const body = await request.json().catch(() => null);
  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid task data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = getSupabaseAdmin();

  const { data, error } = await db
    .from("tasks")
    .insert({
      project_id: d.projectId,
      rater_id: d.raterId,
      title: d.title,
      instructions: d.instructions,
      due_date: d.dueDate || null,
      status: "TODO",
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ message: "Could not assign task." }, { status: 500 });
  }

  await Promise.all([
    createNotification({
      userId: d.raterId,
      type: "TASK_ASSIGNED",
      title: "New Task Assigned",
      message: `New task assigned: "${d.title}".`,
      link: "/rater/dashboard?section=tasks",
    }),
    recordAuditLog({
      actorId: auth.user.id,
      action: "TASK_ASSIGNED",
      entityType: "task",
      entityId: data.id,
      details: { projectId: d.projectId, raterId: d.raterId, title: d.title },
    }),
  ]);

  return NextResponse.json({ ok: true, task: data });
}
