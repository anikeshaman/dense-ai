import { NextResponse } from "next/server";
import { requireApiApprovedRater } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { paginationSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const url = new URL(request.url);
  const { page, pageSize, from, to } = paginationSchema(url.searchParams);

  const db = getSupabaseAdmin();
  const { data, count, error } = await db
    .from("project_applications")
    .select(
      "id, status, note, created_at, updated_at, project:projects(id, title, domain, pay_rate, duration, deadline, status)",
      { count: "exact" }
    )
    .eq("rater_id", auth.user.id)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    return NextResponse.json(
      { message: "Could not fetch applications." },
      { status: 500 }
    );
  }

  const total = count || 0;
  return NextResponse.json({
    items: data || [],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
