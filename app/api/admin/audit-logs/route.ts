import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { paginationSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const url = new URL(request.url);
  const { page, pageSize, from, to } = paginationSchema(url.searchParams);
  const db = getSupabaseAdmin();

  const { data, count, error } = await db
    .from("audit_logs")
    .select(
      "*, actor:users!audit_logs_actor_id_fkey(id, full_name, email, role)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    return NextResponse.json(
      { message: "Could not load audit logs." },
      { status: 500 }
    );
  }

  const total = count || 0;
  return NextResponse.json({
    items: (data || []).map((l) => ({
      ...l,
      actor: Array.isArray(l.actor) ? l.actor[0] : l.actor,
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
