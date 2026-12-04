import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

const createAdminSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(100),
});

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const db = getSupabaseAdmin();
  const { data } = await db
    .from("users")
    .select("id, full_name, email, is_suspended, created_at")
    .eq("role", "ADMIN")
    .order("created_at", { ascending: true });

  return NextResponse.json({ items: data || [] });
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const body = await request.json().catch(() => null);
  const parsed = createAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid admin input." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const db = getSupabaseAdmin();
  const { data: existing } = await db
    .from("users")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { message: "A user with this email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const { data, error } = await db
    .from("users")
    .insert({
      email,
      full_name: parsed.data.fullName,
      password_hash: passwordHash,
      role: "ADMIN",
    })
    .select("id, full_name, email, is_suspended, created_at")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { message: "Could not create admin." },
      { status: 500 }
    );
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: "ADMIN_CREATED",
    entityType: "user",
    entityId: data.id,
    details: { email: data.email },
  });

  return NextResponse.json({ ok: true, admin: data });
}
