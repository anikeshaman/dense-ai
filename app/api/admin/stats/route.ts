import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const db = getSupabaseAdmin();
  const [
    totalRaters,
    approvedRaters,
    pendingVerifications,
    activeProjects,
    openJobs,
    pendingPayments,
    unreadNotifications,
  ] = await Promise.all([
    db.from("users").select("id", { count: "exact", head: true }).eq("role", "RATER"),
    db
      .from("rater_profiles")
      .select("id", { count: "exact", head: true })
      .eq("status", "APPROVED"),
    db
      .from("rater_profiles")
      .select("id", { count: "exact", head: true })
      .in("status", ["SUBMITTED", "NEEDS_MORE_INFO"]),
    db
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("status", "ACTIVE"),
    db
      .from("job_roles")
      .select("id", { count: "exact", head: true })
      .eq("status", "OPEN"),
    db.from("payments").select("amount").eq("status", "PENDING"),
    db
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", auth.user.id)
      .eq("is_read", false),
  ]);

  const pendingPayoutTotal = (pendingPayments.data || []).reduce(
    (sum, p) => sum + Number(p.amount || 0),
    0
  );

  return NextResponse.json({
    totalRaters: totalRaters.count || 0,
    approvedRaters: approvedRaters.count || 0,
    pendingVerifications: pendingVerifications.count || 0,
    activeProjects: activeProjects.count || 0,
    openJobs: openJobs.count || 0,
    pendingPayoutTotal,
    unreadNotifications: unreadNotifications.count || 0,
  });
}
