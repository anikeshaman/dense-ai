import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

export const SESSION_COOKIE = "dense_session";
export const SESSION_HINT_COOKIE = "dense_ui_auth";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type UserRole = "RATER" | "ADMIN";
export type RaterStatus =
  | "EMAIL_PENDING"
  | "EMAIL_VERIFIED"
  | "SUBMITTED"
  | "APPROVED"
  | "REJECTED"
  | "NEEDS_MORE_INFO";

export type SessionPayload = {
  sub: string;
  role: UserRole;
  email: string;
};

export type AuthenticatedUser = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isSuspended: boolean;
  suspendedReason: string | null;
  raterProfile: {
    id: string;
    phone: string;
    country: string;
    cityState: string;
    skills: string[];
    languages: string[];
    education: string;
    experienceYears: number;
    domains: string[];
    linkedinUrl: string;
    portfolioUrl: string | null;
    resumeUrl: string | null;
    availabilityHours: number;
    expectedHourlyRate: number | null;
    paymentMethod: "BANK" | "UPI" | "PAYPAL" | null;
    paymentDetails: Record<string, string>;
    status: RaterStatus;
    rejectionReason: string | null;
    verifiedAt: string | null;
    verifiedBannerSeen: boolean;
    draftStep: number;
    qualityScore: number;
    accuracyScore: number;
    notificationPrefs: { emailUpdates: boolean; projectAlerts: boolean };
    submittedAt: string | null;
  } | null;
};

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET environment variable must be set and at least 32 characters long."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateNumericOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtp(email: string, otp: string): string {
  return crypto
    .createHmac("sha256", Buffer.from(getAuthSecret()))
    .update(`${email.toLowerCase().trim()}:${otp}`)
    .digest("hex");
}

export function constantTimeHexEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (
      typeof payload.sub !== "string" ||
      (payload.role !== "RATER" && payload.role !== "ADMIN") ||
      typeof payload.email !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      role: payload.role,
      email: payload.email,
    };
  } catch {
    return null;
  }
}

export function attachSessionCookie(response: NextResponse, token: string) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  response.cookies.set(SESSION_HINT_COOKIE, "1", {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(SESSION_HINT_COOKIE, "", {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const session = await verifySessionToken(token);
    if (!session) return null;

    const db = getSupabaseAdmin();
    const { data: user, error } = await db
      .from("users")
      .select("id, email, full_name, role, is_suspended, suspended_reason")
      .eq("id", session.sub)
      .maybeSingle();

    if (error || !user) return null;

    let raterProfile: AuthenticatedUser["raterProfile"] = null;
    if (user.role === "RATER") {
      const { data: profile } = await db
        .from("rater_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile) {
        raterProfile = {
          id: profile.id,
          phone: profile.phone ?? "",
          country: profile.country ?? "",
          cityState: profile.city_state ?? "",
          skills: profile.skills ?? [],
          languages: profile.languages ?? [],
          education: profile.education ?? "",
          experienceYears: Number(profile.experience_years ?? 0),
          domains: profile.domains ?? [],
          linkedinUrl: profile.linkedin_url ?? "",
          portfolioUrl: profile.portfolio_url ?? null,
          resumeUrl: profile.resume_url ?? null,
          availabilityHours: Number(profile.availability_hours ?? 20),
          expectedHourlyRate:
            profile.expected_hourly_rate !== null
              ? Number(profile.expected_hourly_rate)
              : null,
          paymentMethod: profile.payment_method ?? null,
          paymentDetails: profile.payment_details ?? {},
          status: profile.status as RaterStatus,
          rejectionReason: profile.rejection_reason ?? null,
          verifiedAt: profile.verified_at ?? null,
          verifiedBannerSeen: Boolean(profile.verified_banner_seen),
          draftStep: Number(profile.draft_step ?? 2),
          qualityScore: Number(profile.quality_score ?? 0),
          accuracyScore: Number(profile.accuracy_score ?? 0),
          notificationPrefs: profile.notification_prefs ?? {
            emailUpdates: true,
            projectAlerts: true,
          },
          submittedAt: profile.submitted_at ?? null,
        };
      }
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role as UserRole,
      isSuspended: Boolean(user.is_suspended),
      suspendedReason: user.suspended_reason ?? null,
      raterProfile,
    };
  } catch {
    return null;
  }
}

export async function requireApiUser() {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json({ message: "Authentication required." }, { status: 401 }),
      user: null,
    };
  }
  if (user.isSuspended) {
    return {
      error: NextResponse.json(
        { message: "Your account has been suspended. Please contact support." },
        { status: 403 }
      ),
      user: null,
    };
  }
  return { error: null, user };
}

export async function requireApiApprovedRater() {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) return auth;
  if (auth.user.role !== "RATER" || auth.user.raterProfile?.status !== "APPROVED") {
    return {
      error: NextResponse.json(
        { message: "Approved rater access is required." },
        { status: 403 }
      ),
      user: null,
    };
  }
  return auth;
}

export async function requireApiAdmin() {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) return auth;
  if (auth.user.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { message: "Administrator privileges are required." },
        { status: 403 }
      ),
      user: null,
    };
  }
  return auth;
}
