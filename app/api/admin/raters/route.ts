import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { paginationSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const url = new URL(request.url);
  const { page, pageSize } = paginationSchema(url.searchParams);
  const search = url.searchParams.get("search")?.trim().toLowerCase() || "";
  const status = url.searchParams.get("status")?.trim() || "";

  const db = getSupabaseAdmin();
  const { data: profiles, error } = await db
    .from("rater_profiles")
    .select(
      "*, user:users!rater_profiles_user_id_fkey(id, email, full_name, is_suspended, suspended_reason, created_at)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ message: "Could not load raters." }, { status: 500 });
  }

  const { data: assignments } = await db
    .from("project_assignments")
    .select("rater_id")
    .eq("status", "ACTIVE");

  const activeCounts = new Map<string, number>();
  for (const a of assignments || []) {
    activeCounts.set(a.rater_id, (activeCounts.get(a.rater_id) || 0) + 1);
  }

  let rows = (profiles || []).map((p) => {
    const u = Array.isArray(p.user) ? p.user[0] : p.user;
    return {
      ...p,
      user: u,
      activeProjectsCount: u ? activeCounts.get(u.id) || 0 : 0,
    };
  });

  if (status && status !== "ALL") {
    if (status === "SUSPENDED") {
      rows = rows.filter((r) => r.user?.is_suspended);
    } else {
      rows = rows.filter((r) => r.status === status && !r.user?.is_suspended);
    }
  }

  if (search) {
    rows = rows.filter((r) => {
      const name = r.user?.full_name?.toLowerCase() || "";
      const email = r.user?.email?.toLowerCase() || "";
      const skills = (r.skills || []).join(" ").toLowerCase();
      return name.includes(search) || email.includes(search) || skills.includes(search);
    });
  }

  const total = rows.length;
  const items = rows.slice((page - 1) * pageSize, page * pageSize);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
