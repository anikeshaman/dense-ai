import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { draftProfileSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) return auth.error!;

  if (auth.user.role !== "RATER" || !auth.user.raterProfile) {
    return NextResponse.json(
      { message: "No rater onboarding draft found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    user: {
      id: auth.user.id,
      email: auth.user.email,
      fullName: auth.user.fullName,
    },
    profile: auth.user.raterProfile,
  });
}

export async function PUT(request: Request) {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) return auth.error!;

  if (auth.user.role !== "RATER" || !auth.user.raterProfile) {
    return NextResponse.json({ message: "Rater profile not found." }, { status: 404 });
  }

  if (auth.user.raterProfile.status === "EMAIL_PENDING") {
    return NextResponse.json(
      { message: "Verify your email before saving professional profile details." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = draftProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        message: parsed.error.issues[0]?.message || "Invalid draft data.",
        issues: parsed.error.flatten().fieldErrors,
      },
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
  if (d.expectedHourlyRate !== undefined) {
    updates.expected_hourly_rate =
      d.expectedHourlyRate === "" || d.expectedHourlyRate === null
        ? null
        : Number(d.expectedHourlyRate);
  }
  if (d.draftStep !== undefined) updates.draft_step = d.draftStep;

  if (Object.keys(updates).length > 0) {
    const { error } = await db
      .from("rater_profiles")
      .update(updates)
      .eq("user_id", auth.user.id);
    if (error) {
      return NextResponse.json(
        { message: "Could not save draft." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ ok: true });
}
