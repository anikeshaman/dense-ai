import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  attachSessionCookie,
  hashPassword,
  signSessionToken,
} from "@/lib/auth";
import { issueAndSendOtp } from "@/lib/otp-service";
import {
  checkMemoryRateLimit,
  getRequestIp,
  registerSchema,
} from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = getRequestIp(request);
  const ipLimit = checkMemoryRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { message: "Too many registration attempts. Please try again later." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        message: parsed.error.issues[0]?.message || "Invalid registration details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { fullName, phone, country, cityState, password } = parsed.data;
  const email = parsed.data.email.toLowerCase().trim();

  let db;
  try {
    db = getSupabaseAdmin();
  } catch (err) {
    return NextResponse.json(
      {
        message:
          err instanceof Error
            ? err.message
            : "Database is not configured.",
      },
      { status: 503 }
    );
  }
  const { data: existing } = await db
    .from("users")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { message: "An account with this email already exists. Please log in to continue." },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);

  const { data: user, error: userErr } = await db
    .from("users")
    .insert({
      email,
      password_hash: passwordHash,
      role: "RATER",
      full_name: fullName,
    })
    .select("id, email, role, full_name")
    .single();

  if (userErr || !user) {
    return NextResponse.json(
      { message: "Could not create account. Please try again." },
      { status: 500 }
    );
  }

  const { error: profileErr } = await db.from("rater_profiles").insert({
    user_id: user.id,
    phone,
    country,
    city_state: cityState,
    status: "EMAIL_PENDING",
    draft_step: 2,
  });

  if (profileErr) {
    await db.from("users").delete().eq("id", user.id);
    return NextResponse.json(
      { message: "Could not initialize rater profile." },
      { status: 500 }
    );
  }

  const otpRes = await issueAndSendOtp({
    userId: user.id,
    email: user.email,
    fullName: user.full_name,
    enforceCooldown: false,
  });

  const token = await signSessionToken({
    sub: user.id,
    role: "RATER",
    email: user.email,
  });

  const response = NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      status: "EMAIL_PENDING",
    },
    cooldownSeconds: otpRes.ok ? otpRes.cooldownSeconds : 60,
    emailSent: otpRes.ok ? otpRes.emailSent : false,
    emailWarning: otpRes.ok ? otpRes.emailWarning : undefined,
  });

  attachSessionCookie(response, token);
  return response;
}
