import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { submitProfileSchema } from "@/lib/validation";
import {
  sendAdminNewApplicationEmail,
  sendApplicationReceivedEmail,
} from "@/lib/email";
import { notifyAllAdmins } from "@/lib/notifications";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) return auth.error!;

  if (auth.user.role !== "RATER" || !auth.user.raterProfile) {
    return NextResponse.json({ message: "Rater profile not found." }, { status: 404 });
  }

  if (auth.user.raterProfile.status === "EMAIL_PENDING") {
    return NextResponse.json(
      { message: "Please verify your email address before submitting." },
      { status: 403 }
    );
  }

  if (auth.user.raterProfile.status === "APPROVED") {
    return NextResponse.json(
      { message: "Your profile is already approved." },
      { status: 400 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = submitProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        message: parsed.error.issues[0]?.message || "Please complete all required fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = getSupabaseAdmin();

  const { error } = await db
    .from("rater_profiles")
    .update({
      skills: d.skills,
      languages: d.languages,
      education: d.education,
      experience_years: d.experienceYears,
      domains: d.domains,
      linkedin_url: d.linkedinUrl,
      portfolio_url: d.portfolioUrl || null,
      resume_url: d.resumeUrl || null,
      availability_hours: d.availabilityHours,
      expected_hourly_rate:
        d.expectedHourlyRate === "" || d.expectedHourlyRate === null || d.expectedHourlyRate === undefined
          ? null
          : Number(d.expectedHourlyRate),
      status: "SUBMITTED",
      rejection_reason: null,
      draft_step: 4,
      submitted_at: new Date().toISOString(),
    })
    .eq("user_id", auth.user.id);

  if (error) {
    return NextResponse.json(
      { message: "Could not submit your application." },
      { status: 500 }
    );
  }

  await Promise.all([
    notifyAllAdmins({
      type: "NEW_RATER_APPLICATION",
      title: "New Rater Application",
      message: `${auth.user.fullName} (${auth.user.email}) submitted an application for review.`,
      link: `/admin?section=applications&review=${auth.user.raterProfile.id}`,
    }),
    sendAdminNewApplicationEmail({
      raterName: auth.user.fullName,
      raterEmail: auth.user.email,
      skills: d.skills,
      linkedinUrl: d.linkedinUrl,
      applicationId: auth.user.raterProfile.id,
    }),
    sendApplicationReceivedEmail(auth.user.email, auth.user.fullName),
    recordAuditLog({
      actorId: auth.user.id,
      action: "RATER_APPLICATION_SUBMITTED",
      entityType: "rater_profile",
      entityId: auth.user.raterProfile.id,
      details: { email: auth.user.email, skills: d.skills },
    }),
  ]);

  return NextResponse.json({ ok: true, status: "SUBMITTED" });
}
