import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { applicationReviewSchema } from "@/lib/validation";
import { applyRaterApplicationDecision } from "@/lib/rater-review";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id } = await params;
  const db = getSupabaseAdmin();

  const { data, error } = await db
    .from("rater_profiles")
    .select(
      "*, user:users!rater_profiles_user_id_fkey(id, email, full_name, is_suspended, created_at)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { message: "Application not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    application: {
      ...data,
      user: Array.isArray(data.user) ? data.user[0] : data.user,
    },
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = applicationReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid review action." },
      { status: 400 }
    );
  }

  const { action, reason } = parsed.data;
  const db = getSupabaseAdmin();
  const result = await applyRaterApplicationDecision({
    db,
    profileId: id,
    actorId: auth.user.id,
    action,
    reason,
  });

  if (!result.ok) {
    return NextResponse.json(
      { message: result.message },
      { status: result.status }
    );
  }

  return NextResponse.json({ ok: true, status: result.nextStatus });
}
