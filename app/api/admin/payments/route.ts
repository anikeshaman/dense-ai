import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { paginationSchema } from "@/lib/validation";
import { createNotification } from "@/lib/notifications";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

const createPaymentSchema = z.object({
  raterId: z.string().uuid(),
  projectId: z.string().uuid().nullable().optional(),
  amount: z.coerce.number().positive(),
  currency: z.string().trim().min(3).max(10).default("USD"),
  description: z.string().trim().max(300).default(""),
  status: z.enum(["PENDING", "PAID"]).default("PENDING"),
  reference: z.string().trim().max(200).optional(),
});

export async function GET(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const url = new URL(request.url);
  const { page, pageSize, from, to } = paginationSchema(url.searchParams);
  const status = url.searchParams.get("status")?.trim() || "";

  const db = getSupabaseAdmin();
  let query = db
    .from("payments")
    .select(
      "*, project:projects(id, title), rater:users!payments_rater_id_fkey(id, full_name, email)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (status && status !== "ALL") query = query.eq("status", status);

  const { data, count, error } = await query.range(from, to);
  if (error) {
    return NextResponse.json({ message: "Could not load payments." }, { status: 500 });
  }

  const total = count || 0;
  return NextResponse.json({
    items: (data || []).map((p) => ({
      ...p,
      project: Array.isArray(p.project) ? p.project[0] : p.project,
      rater: Array.isArray(p.rater) ? p.rater[0] : p.rater,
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
  const parsed = createPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid payment data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = getSupabaseAdmin();

  const { data, error } = await db
    .from("payments")
    .insert({
      rater_id: d.raterId,
      project_id: d.projectId || null,
      amount: d.amount,
      currency: d.currency.toUpperCase(),
      description: d.description,
      status: d.status,
      reference: d.reference || null,
      paid_at: d.status === "PAID" ? new Date().toISOString() : null,
      paid_by: d.status === "PAID" ? auth.user.id : null,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ message: "Could not record payment." }, { status: 500 });
  }

  await Promise.all([
    createNotification({
      userId: d.raterId,
      type: "PAYMENT_RECORDED",
      title: d.status === "PAID" ? "Payout Sent" : "Earnings Recorded",
      message: `${d.currency.toUpperCase()} ${d.amount.toFixed(2)} ${d.status === "PAID" ? "marked as paid" : "added to pending payouts"}.`,
      link: "/rater/dashboard?section=earnings",
    }),
    recordAuditLog({
      actorId: auth.user.id,
      action: "PAYMENT_CREATED",
      entityType: "payment",
      entityId: data.id,
      details: { raterId: d.raterId, amount: d.amount, status: d.status },
    }),
  ]);

  return NextResponse.json({ ok: true, payment: data });
}
