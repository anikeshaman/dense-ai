import { NextResponse } from "next/server";
import { z } from "zod";
import {
  hashPassword,
  requireApiApprovedRater,
  verifyPassword,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const schema = z
  .object({
    currentPassword: z.string().min(1).max(100),
    newPassword: z.string().min(8, "Minimum 8 characters.").max(100),
    confirmPassword: z.string().min(8).max(100),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  });

export async function PATCH(request: Request) {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid password input." },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  const { data: user } = await db
    .from("users")
    .select("password_hash")
    .eq("id", auth.user.id)
    .single();

  if (
    !user ||
    !(await verifyPassword(parsed.data.currentPassword, user.password_hash))
  ) {
    return NextResponse.json(
      { message: "Current password is incorrect." },
      { status: 400 }
    );
  }

  const nextHash = await hashPassword(parsed.data.newPassword);
  await db
    .from("users")
    .update({ password_hash: nextHash })
    .eq("id", auth.user.id);

  return NextResponse.json({ ok: true });
}
