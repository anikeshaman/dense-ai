import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { issueAndSendOtp } from "@/lib/otp-service";
import {
  checkMemoryRateLimit,
  getRequestIp,
  sendOtpSchema,
} from "@/lib/validation";

export const runtime = "nodejs";

async function handleSendOtp(request: Request, enforceCooldown: boolean) {
  const ip = getRequestIp(request);
  const ipLimit = checkMemoryRateLimit(`otp-send:${ip}`, 15, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { message: "Too many OTP requests. Please wait before trying again." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const parsed = sendOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid email." }, { status: 400 });
  }

  const sessionUser = await getCurrentUser();
  const db = getSupabaseAdmin();

  let targetUser: { id: string; email: string; full_name: string } | null = null;
  if (sessionUser) {
    targetUser = {
      id: sessionUser.id,
      email: sessionUser.email,
      full_name: sessionUser.fullName,
    };
  } else if (parsed.data.email) {
    const { data } = await db
      .from("users")
      .select("id, email, full_name")
      .eq("email", parsed.data.email.toLowerCase().trim())
      .maybeSingle();
    targetUser = data;
  }

  if (!targetUser) {
    return NextResponse.json(
      { message: "Account not found. Please register first." },
      { status: 404 }
    );
  }

  const res = await issueAndSendOtp({
    userId: targetUser.id,
    email: targetUser.email,
    fullName: targetUser.full_name,
    enforceCooldown,
  });

  if (!res.ok) {
    return NextResponse.json(
      { message: res.message, retryAfterSeconds: res.retryAfterSeconds },
      { status: res.status }
    );
  }

  return NextResponse.json({
    ok: true,
    cooldownSeconds: res.cooldownSeconds,
    expiresInSeconds: res.expiresInSeconds,
    emailSent: res.emailSent,
    emailWarning: res.emailWarning,
  });
}

export async function POST(request: Request) {
  return handleSendOtp(request, true);
}
