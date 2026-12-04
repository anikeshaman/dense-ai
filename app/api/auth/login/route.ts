import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  attachSessionCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import {
  checkMemoryRateLimit,
  getRequestIp,
  loginSchema,
} from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = getRequestIp(request);
  const ipLimit = checkMemoryRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { message: "Too many login attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid credentials." },
      { status: 400 }
    );
  }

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

  const { data: user } = await db
    .from("users")
    .select("id, email, password_hash, role, full_name, is_suspended")
    .eq("email", email)
    .maybeSingle();

  if (!user || !(await verifyPassword(parsed.data.password, user.password_hash))) {
    return NextResponse.json(
      { message: "Invalid email or password." },
      { status: 401 }
    );
  }

  if (user.is_suspended) {
    return NextResponse.json(
      { message: "Your account has been suspended. Contact support." },
      { status: 403 }
    );
  }

  let status: string | null = null;
  if (user.role === "RATER") {
    const { data: profile } = await db
      .from("rater_profiles")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();
    status = profile?.status ?? "EMAIL_PENDING";
  }

  const token = await signSessionToken({
    sub: user.id,
    role: user.role,
    email: user.email,
  });

  const redirectTo =
    user.role === "ADMIN"
      ? "/admin"
      : status === "APPROVED"
        ? "/rater/dashboard"
        : status === "EMAIL_PENDING" || status === "EMAIL_VERIFIED"
          ? "/join-as-freelancer"
          : "/verification-status";

  const response = NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      status,
    },
    redirectTo,
  });

  attachSessionCookie(response, token);
  return response;
}
