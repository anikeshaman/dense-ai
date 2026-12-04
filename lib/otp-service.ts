import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  constantTimeHexEquals,
  generateNumericOtp,
  hashOtp,
} from "@/lib/auth";
import { sendOtpEmail } from "@/lib/email";

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const MAX_SENDS_PER_HOUR = 6;

export async function issueAndSendOtp({
  userId,
  email,
  fullName,
  enforceCooldown,
}: {
  userId: string;
  email: string;
  fullName: string;
  enforceCooldown: boolean;
}) {
  const db = getSupabaseAdmin();
  const normalizedEmail = email.toLowerCase().trim();
  const now = Date.now();
  const oneHourAgo = new Date(now - 60 * 60 * 1000).toISOString();

  const { data: recentOtps } = await db
    .from("email_otps")
    .select("id, last_sent_at, resend_count, created_at")
    .eq("user_id", userId)
    .gte("created_at", oneHourAgo)
    .order("created_at", { ascending: false });

  if (recentOtps && recentOtps.length >= MAX_SENDS_PER_HOUR) {
    return {
      ok: false as const,
      status: 429,
      retryAfterSeconds: 300,
      message: "Too many OTP requests. Please try again later.",
    };
  }

  const latest = recentOtps?.[0];
  if (enforceCooldown && latest) {
    const elapsed = now - new Date(latest.last_sent_at).getTime();
    if (elapsed < RESEND_COOLDOWN_MS) {
      const retryAfterSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      return {
        ok: false as const,
        status: 429,
        retryAfterSeconds,
        message: `Please wait ${retryAfterSeconds}s before requesting another code.`,
      };
    }
  }

  await db
    .from("email_otps")
    .update({ consumed_at: new Date(now).toISOString() })
    .eq("user_id", userId)
    .is("consumed_at", null);

  const otp = generateNumericOtp();
  const otpHash = hashOtp(normalizedEmail, otp);
  const expiresAt = new Date(now + OTP_TTL_MS).toISOString();

  const { error: insertError } = await db.from("email_otps").insert({
    user_id: userId,
    email: normalizedEmail,
    otp_hash: otpHash,
    attempts: 0,
    resend_count: (latest?.resend_count ?? 0) + (enforceCooldown ? 1 : 0),
    last_sent_at: new Date(now).toISOString(),
    expires_at: expiresAt,
  });

  if (insertError) {
    throw insertError;
  }

  const emailResult = await sendOtpEmail(normalizedEmail, fullName, otp);

  return {
    ok: true as const,
    cooldownSeconds: 60,
    expiresInSeconds: 600,
    emailSent: emailResult.ok,
    emailWarning: emailResult.ok
      ? undefined
      : "Email delivery is currently unavailable; check email logs or Resend configuration.",
  };
}

export async function verifyUserOtp({
  userId,
  email,
  otp,
}: {
  userId: string;
  email: string;
  otp: string;
}) {
  const db = getSupabaseAdmin();
  const normalizedEmail = email.toLowerCase().trim();

  const { data: otpRow } = await db
    .from("email_otps")
    .select("id, otp_hash, attempts, expires_at")
    .eq("user_id", userId)
    .is("consumed_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!otpRow) {
    return {
      ok: false as const,
      status: 400,
      message: "No active verification code found. Please request a new code.",
    };
  }

  if (new Date(otpRow.expires_at).getTime() <= Date.now()) {
    await db
      .from("email_otps")
      .update({ consumed_at: new Date().toISOString() })
      .eq("id", otpRow.id);
    return {
      ok: false as const,
      status: 400,
      message: "Verification code expired. Please request a new code.",
    };
  }

  if (otpRow.attempts >= MAX_OTP_ATTEMPTS) {
    return {
      ok: false as const,
      status: 429,
      message: "Maximum attempts (5) reached. Please resend a new verification code.",
    };
  }

  const candidateHash = hashOtp(normalizedEmail, otp);
  if (!constantTimeHexEquals(candidateHash, otpRow.otp_hash)) {
    const nextAttempts = otpRow.attempts + 1;
    await db
      .from("email_otps")
      .update({ attempts: nextAttempts })
      .eq("id", otpRow.id);

    const remaining = Math.max(0, MAX_OTP_ATTEMPTS - nextAttempts);
    return {
      ok: false as const,
      status: remaining === 0 ? 429 : 400,
      message:
        remaining === 0
          ? "Maximum attempts (5) reached. Please request a new code."
          : `Invalid verification code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
    };
  }

  await db
    .from("email_otps")
    .update({ consumed_at: new Date().toISOString() })
    .eq("id", otpRow.id);

  const { data: profile } = await db
    .from("rater_profiles")
    .select("status, draft_step")
    .eq("user_id", userId)
    .maybeSingle();

  if (profile && profile.status === "EMAIL_PENDING") {
    await db
      .from("rater_profiles")
      .update({
        status: "EMAIL_VERIFIED",
        draft_step: Math.max(3, Number(profile.draft_step || 3)),
      })
      .eq("user_id", userId);
  }

  return { ok: true as const };
}
