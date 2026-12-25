import type { SupabaseClient } from "@supabase/supabase-js";
import { recordAuditLog } from "@/lib/audit";
import { sendRaterApprovedEmail, sendRaterDecisionEmail } from "@/lib/email";
import { createNotification } from "@/lib/notifications";

export type ReviewAction = "APPROVE" | "REJECT" | "NEEDS_MORE_INFO";

type JoinedUser = {
  id: string;
  email: string;
  full_name: string;
  is_suspended?: boolean;
};

type ApplicationWithUser = {
  id: string;
  user_id: string;
  status: string;
  user: JoinedUser | JoinedUser[] | null;
};

function unwrapUser(user: JoinedUser | JoinedUser[] | null): JoinedUser | null {
  return Array.isArray(user) ? user[0] || null : user;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Applies an admin review decision to one rater profile, sends the corresponding
 * email and in-app notification, and writes an audit log entry.
 */
export async function applyRaterApplicationDecision({
  db,
  profileId,
  actorId,
  action,
  reason,
  bulk = false,
}: {
  db: SupabaseClient;
  profileId: string;
  actorId: string;
  action: ReviewAction;
  reason?: string;
  bulk?: boolean;
}): Promise<
  | { ok: true; nextStatus: string; emailSent: boolean }
  | { ok: false; status: number; message: string }
> {
  if (
    (action === "REJECT" || action === "NEEDS_MORE_INFO") &&
    (!reason || reason.trim().length < 5)
  ) {
    return {
      ok: false,
      status: 400,
      message: "Please provide a clear reason or message for the rater.",
    };
  }

  const { data: profile } = await db
    .from("rater_profiles")
    .select("id, user_id, status, user:users!rater_profiles_user_id_fkey(id, email, full_name)")
    .eq("id", profileId)
    .maybeSingle();

  if (!profile) {
    return { ok: false, status: 404, message: "Application not found." };
  }

  const user = unwrapUser((profile as ApplicationWithUser).user);
  if (!user) {
    return { ok: false, status: 404, message: "User not found." };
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
    updates.verified_by = actorId;
    updates.verified_banner_seen = false;
  }

  const { error } = await db
    .from("rater_profiles")
    .update(updates)
    .eq("id", profileId);

  if (error) {
    return {
      ok: false,
      status: 500,
      message: "Could not update application status.",
    };
  }

  let emailSent = false;
  if (action === "APPROVE") {
    const [emailResult] = await Promise.all([
      sendRaterApprovedEmail(user.email, user.full_name),
      createNotification({
        userId: user.id,
        type: "PROFILE_APPROVED",
        title: "Profile Verified",
        message: "Your profile is verified and created. Welcome to Dense AI!",
        link: "/rater/dashboard",
      }),
    ]);
    emailSent = emailResult.ok;
  } else {
    const decisionStatus = action === "REJECT" ? "REJECTED" : "NEEDS_MORE_INFO";
    const [emailResult] = await Promise.all([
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
    emailSent = emailResult.ok;
  }

  await recordAuditLog({
    actorId,
    action: `RATER_APPLICATION_${action}`,
    entityType: "rater_profile",
    entityId: profileId,
    details: {
      raterEmail: user.email,
      nextStatus,
      reason: reason || null,
      ...(bulk ? { bulkApproved: true } : {}),
    },
  });

  return { ok: true, nextStatus, emailSent };
}

/**
 * Approves a bounded batch of SUBMITTED non-suspended rater applications
 * sequentially with gentle spacing between SMTP sends to avoid rate limits.
 */
export async function bulkApproveSubmittedApplications({
  db,
  actorId,
  applicationIds,
  batchSize = 20,
}: {
  db: SupabaseClient;
  actorId: string;
  applicationIds?: string[];
  batchSize?: number;
}) {
  const safeLimit = Math.min(25, Math.max(1, batchSize));

  let query = db
    .from("rater_profiles")
    .select(
      "id, user:users!rater_profiles_user_id_fkey(id, email, full_name, is_suspended)"
    )
    .eq("status", "SUBMITTED")
    .order("submitted_at", { ascending: true, nullsFirst: false })
    .limit(safeLimit);

  if (applicationIds && applicationIds.length > 0) {
    query = query.in("id", applicationIds);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error("Could not load pending applications.");
  }

  const candidates = ((data || []) as ApplicationWithUser[]).filter((row) => {
    const user = unwrapUser(row.user);
    return Boolean(user && !user.is_suspended);
  });

  const approvedIds: string[] = [];
  let emailFailures = 0;

  for (let i = 0; i < candidates.length; i += 1) {
    const result = await applyRaterApplicationDecision({
      db,
      profileId: candidates[i].id,
      actorId,
      action: "APPROVE",
      bulk: true,
    });
    if (result.ok) {
      approvedIds.push(candidates[i].id);
      if (!result.emailSent) emailFailures += 1;
    }
    if (i < candidates.length - 1) {
      await sleep(150);
    }
  }

  const { count: remainingPending } = await db
    .from("rater_profiles")
    .select("id", { count: "exact", head: true })
    .eq("status", "SUBMITTED");

  return {
    processedCount: approvedIds.length,
    approvedIds,
    remainingPending: remainingPending || 0,
    emailFailures,
  };
}
