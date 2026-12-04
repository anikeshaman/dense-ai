import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { createNotification } from "@/lib/notifications";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

const schema = z.object({
  status: z.enum(["PENDING", "PAID"]),
  reference: z.string().trim().max(200).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payment update." }, { status: 400 });
  }

  const db = getSupabaseAdmin();
  const isPaid = parsed.data.status === "PAID";

  const { data, error } = await db
    .from("payments")
    .update({
      status: parsed.data.status,
      reference: parsed.data.reference || null,
      paid_at: isPaid ? new Date().toISOString() : null,
      paid_by: isPaid ? auth.user.id : null,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ message: "Payment not found." }, { status: 404 });
  }

  if (isPaid) {
    await createNotification({
      userId: data.rater_id,
      type: "PAYMENT_PAID",
      title: "Payout Completed",
      message: `Your payout of ${data.currency} ${Number(data.amount).toFixed(2)} has been marked as paid.`,
      link: "/rater/dashboard?section=earnings",
    });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: isPaid ? "PAYMENT_MARKED_PAID" : "PAYMENT_UPDATED",
    entityType: "payment",
    entityId: id,
    details: { status: parsed.data.status, reference: parsed.data.reference || null },
  });

  return NextResponse.json({ ok: true, payment: data });
}
