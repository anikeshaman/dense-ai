import { NextResponse } from "next/server";
import { requireApiApprovedRater } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const db = getSupabaseAdmin();
  const { data: assignments, error } = await db
    .from("project_assignments")
    .select(
      "id, status, assigned_at, project:projects(id, title, description, domain, pay_rate, duration, deadline, status)"
    )
    .eq("rater_id", auth.user.id)
    .eq("status", "ACTIVE")
    .order("assigned_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { message: "Could not load active projects." },
      { status: 500 }
    );
  }

  const { data: tasks } = await db
    .from("tasks")
    .select("project_id, status")
    .eq("rater_id", auth.user.id);

  const counts = new Map<string, { total: number; pending: number }>();
  for (const t of tasks || []) {
    const cur = counts.get(t.project_id) || { total: 0, pending: 0 };
    cur.total += 1;
    if (t.status === "TODO" || t.status === "IN_PROGRESS") {
      cur.pending += 1;
    }
    counts.set(t.project_id, cur);
  }

  const items = (assignments || []).map((a) => {
    const proj = Array.isArray(a.project) ? a.project[0] : a.project;
    const c = proj ? counts.get(proj.id) || { total: 0, pending: 0 } : { total: 0, pending: 0 };
    return {
      ...a,
      project: proj,
      totalTasks: c.total,
      pendingTasks: c.pending,
    };
  });

  return NextResponse.json({ items });
}
