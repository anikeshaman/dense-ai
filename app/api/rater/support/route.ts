import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiApprovedRater } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { notifyAllAdmins } from "@/lib/notifications";

export const runtime = "nodejs";

const ticketSchema = z.object({
  subject: z.string().trim().min(3, "Enter a subject.").max(200),
  message: z.string().trim().min(10, "Describe your question or issue.").max(3000),
});

export async function GET() {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const db = getSupabaseAdmin();
  const { data } = await db
    .from("support_tickets")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  return NextResponse.json({ items: data || [] });
}

export async function POST(request: Request) {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const body = await request.json().catch(() => null);
  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid support ticket." },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from("support_tickets")
    .insert({
      user_id: auth.user.id,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: "OPEN",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { message: "Could not submit ticket." },
      { status: 500 }
    );
  }

  await notifyAllAdmins({
    type: "SUPPORT_TICKET",
    title: "New Support Ticket",
    message: `${auth.user.fullName}: ${parsed.data.subject}`,
    link: "/admin?section=notifications",
  });

  return NextResponse.json({ ok: true, ticket: data });
}
