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

  const [{ data, count }, { count: unreadCount }] = await Promise.all([
    db
      .from("notifications")
      .select("*", { count: "exact" })
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false })
      .range(from, to),
    db
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", auth.user.id)
      .eq("is_read", false),
  ]);

  const total = count || 0;
  return NextResponse.json({
    items: data || [],
    unreadCount: unreadCount || 0,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const body = (await request.json().catch(() => ({}))) as { id?: string };
  const db = getSupabaseAdmin();

  if (body.id) {
    await db
      .from("notifications")
      .update({ is_read: true })
      .eq("id", body.id)
      .eq("user_id", auth.user.id);
  } else {
    await db
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", auth.user.id)
      .eq("is_read", false);
  }

  return NextResponse.json({ ok: true });
}
