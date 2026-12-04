import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiApprovedRater } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { isValidLinkedInUrl } from "@/lib/validation";

export const runtime = "nodejs";

const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(6).max(30).optional(),
  country: z.string().trim().min(2).max(100).optional(),
  cityState: z.string().trim().min(2).max(120).optional(),
  skills: z.array(z.string().trim().min(1).max(80)).min(1).max(30).optional(),
  languages: z.array(z.string().trim().min(1).max(80)).min(1).max(20).optional(),
  education: z.string().trim().min(2).max(300).optional(),
  experienceYears: z.coerce.number().min(0).max(60).optional(),
  domains: z.array(z.string().trim().min(1).max(80)).min(1).max(20).optional(),
  linkedinUrl: z
    .string()
    .trim()
    .refine(isValidLinkedInUrl, { message: "Enter a valid LinkedIn URL." })
    .optional(),
  portfolioUrl: z.string().trim().max(500).nullable().optional(),
  resumeUrl: z.string().trim().max(500).nullable().optional(),
  availabilityHours: z.coerce.number().int().min(1).max(80).optional(),
  expectedHourlyRate: z.coerce.number().min(0).max(1000).nullable().optional(),
  paymentMethod: z.enum(["BANK", "UPI", "PAYPAL"]).nullable().optional(),
  paymentDetails: z.record(z.string(), z.string().max(200)).optional(),
  notificationPrefs: z
    .object({
      emailUpdates: z.boolean(),
      projectAlerts: z.boolean(),
    })
    .optional(),
  verifiedBannerSeen: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  return NextResponse.json({
    user: {
      id: auth.user.id,
      email: auth.user.email,
      fullName: auth.user.fullName,
      role: auth.user.role,
    },
    profile: auth.user.raterProfile,
  });
}

export async function PUT(request: Request) {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const body = await request.json().catch(() => null);
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid profile update." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = getSupabaseAdmin();

  if (d.fullName) {
    await db
      .from("users")
      .update({ full_name: d.fullName })
      .eq("id", auth.user.id);
  }

  const updates: Record<string, unknown> = {};
  if (d.phone !== undefined) updates.phone = d.phone;
  if (d.country !== undefined) updates.country = d.country;
  if (d.cityState !== undefined) updates.city_state = d.cityState;
  if (d.skills !== undefined) updates.skills = d.skills;
  if (d.languages !== undefined) updates.languages = d.languages;
  if (d.education !== undefined) updates.education = d.education;
  if (d.experienceYears !== undefined) updates.experience_years = d.experienceYears;
  if (d.domains !== undefined) updates.domains = d.domains;
  if (d.linkedinUrl !== undefined) updates.linkedin_url = d.linkedinUrl;
  if (d.portfolioUrl !== undefined) updates.portfolio_url = d.portfolioUrl || null;
  if (d.resumeUrl !== undefined) updates.resume_url = d.resumeUrl || null;
  if (d.availabilityHours !== undefined) updates.availability_hours = d.availabilityHours;
  if (d.expectedHourlyRate !== undefined) updates.expected_hourly_rate = d.expectedHourlyRate;
  if (d.paymentMethod !== undefined) updates.payment_method = d.paymentMethod;
  if (d.paymentDetails !== undefined) updates.payment_details = d.paymentDetails;
  if (d.notificationPrefs !== undefined) updates.notification_prefs = d.notificationPrefs;
  if (d.verifiedBannerSeen !== undefined) updates.verified_banner_seen = d.verifiedBannerSeen;

  if (Object.keys(updates).length > 0) {
    const { error } = await db
      .from("rater_profiles")
      .update(updates)
      .eq("user_id", auth.user.id);
    if (error) {
      return NextResponse.json(
        { message: "Could not update profile." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ ok: true });
}
