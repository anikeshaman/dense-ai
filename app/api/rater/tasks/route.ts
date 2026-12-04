import { NextResponse } from "next/server";
import { requireApiApprovedRater } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { paginationSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const url = new URL(request.url);
  const status = url.searchParams.get("status")?.trim() || "";
  const { page, pageSize, from, to } = paginationSchema(url.searchParams);

  const db = getSupabaseAdmin();
  let query = db
    .from("tasks")
    .select("*, project:projects(id, title, domain)", { count: "exact" })
    .eq("rater_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data, count, error } = await query.range(from, to);
  if (error) {
    return NextResponse.json({ message: "Could not load tasks." }, { status: 500 });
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
