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
  const { data: allRows } = await db
    .from("payments")
    .select("amount, status")
    .eq("rater_id", auth.user.id);

  let totalEarned = 0;
  let pendingPayouts = 0;
  for (const row of allRows || []) {
    const amt = Number(row.amount || 0);
    if (row.status === "PAID") totalEarned += amt;
    else pendingPayouts += amt;
  }

  const { data, count, error } = await db
    .from("payments")
    .select("*, project:projects(id, title)", { count: "exact" })
    .eq("rater_id", auth.user.id)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    return NextResponse.json(
      { message: "Could not fetch earnings." },
      { status: 500 }
    );
  }

  const total = count || 0;
  return NextResponse.json({
    summary: {
      totalEarned,
      pendingPayouts,
      paymentMethod: auth.user.raterProfile?.paymentMethod || null,
      paymentDetails: auth.user.raterProfile?.paymentDetails || {},
    },
    items: data || [],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
