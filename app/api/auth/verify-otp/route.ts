import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { verifyUserOtp } from "@/lib/otp-service";
import {
  checkMemoryRateLimit,
  getRequestIp,
  otpVerifySchema,
} from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = getRequestIp(request);
  const ipLimit = checkMemoryRateLimit(`otp-verify:${ip}`, 20, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { message: "Too many verification attempts. Please wait and try again." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = otpVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid verification code." },
      { status: 400 }
    );
  }

  const sessionUser = await getCurrentUser();
  const db = getSupabaseAdmin();

  let userId = sessionUser?.id;
  let email = sessionUser?.email;

  if (!userId && parsed.data.email) {
    const { data } = await db
      .from("users")
      .select("id, email")
      .eq("email", parsed.data.email.toLowerCase().trim())
      .maybeSingle();
    userId = data?.id;
    email = data?.email;
  }

  if (!userId || !email) {
    return NextResponse.json(
      { message: "Session expired or account not found. Please log in." },
      { status: 401 }
    );
  }

  const result = await verifyUserOtp({
    userId,
    email,
    otp: parsed.data.otp,
  });

  if (!result.ok) {
    return NextResponse.json(
      { message: result.message },
      { status: result.status }
    );
  }

  return NextResponse.json({ ok: true, status: "EMAIL_VERIFIED" });
}
