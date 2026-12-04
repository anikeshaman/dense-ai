import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { applicationReviewSchema } from "@/lib/validation";
import {
  sendRaterApprovedEmail,
  sendRaterDecisionEmail,
} from "@/lib/email";
import { createNotification } from "@/lib/notifications";
import { recordAuditLog } from "@/lib/audit";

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
  if ((action === "REJECT" || action === "NEEDS_MORE_INFO") && (!reason || reason.trim().length < 5)) {
    return NextResponse.json(
      { message: "Please provide a clear reason or message for the rater." },
      { status: 400 }
    );
  }

  const db = getSupabaseAdmin();
  const { data: profile } = await db
    .from("rater_profiles")
    .select("*, user:users!rater_profiles_user_id_fkey(id, email, full_name)")
    .eq("id", id)
    .maybeSingle();

  if (!profile) {
    return NextResponse.json(
      { message: "Application not found." },
      { status: 404 }
    );
  }

  const user = Array.isArray(profile.user) ? profile.user[0] : profile.user;
  if (!user) {
    return NextResponse.json({ message: "User not found." }, { status: 404 });
  }

  const nextStatus =
    action === "APPROVE"
      ? "APPROVED"
      : action === "REJECT"
        ? "REJECTED"
        : "NEEDS_MORE_INFO";

  const updates: Record<string, unknown> = {
    status: nextStatus,
    rejection_reason: action === "APPROVE" ? null : reason?.trim() || null,
  };

  if (action === "APPROVE") {
    updates.verified_at = new Date().toISOString();
    updates.verified_by = auth.user.id;
    updates.verified_banner_seen = false;
  }

  const { error } = await db
    .from("rater_profiles")
    .update(updates)
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { message: "Could not update application status." },
      { status: 500 }
    );
  }

  if (action === "APPROVE") {
    await Promise.all([
      sendRaterApprovedEmail(user.email, user.full_name),
      createNotification({
        userId: user.id,
        type: "PROFILE_APPROVED",
        title: "Profile Verified",
        message: "Your profile is verified and created. Welcome to Dense AI!",
        link: "/rater/dashboard",
      }),
    ]);
  } else {
    const decisionStatus = action === "REJECT" ? "REJECTED" : "NEEDS_MORE_INFO";
    await Promise.all([
      sendRaterDecisionEmail({
        to: user.email,
        fullName: user.full_name,
        status: decisionStatus,
        reason: reason!.trim(),
      }),
      createNotification({
        userId: user.id,
        type: decisionStatus,
        title:
          decisionStatus === "NEEDS_MORE_INFO"
            ? "More Information Requested"
            : "Application Update",
        message: reason!.trim(),
        link: "/verification-status",
      }),
    ]);
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: `RATER_APPLICATION_${action}`,
    entityType: "rater_profile",
    entityId: id,
    details: { raterEmail: user.email, nextStatus, reason: reason || null },
  });

  return NextResponse.json({ ok: true, status: nextStatus });
}
