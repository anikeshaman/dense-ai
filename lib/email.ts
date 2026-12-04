import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { site } from "@/lib/config";

function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export async function getAdminNotifyEmail(): Promise<string> {
  if (process.env.ADMIN_NOTIFY_EMAIL) {
    return process.env.ADMIN_NOTIFY_EMAIL;
  }
  try {
    const db = getSupabaseAdmin();
    const { data } = await db
      .from("app_settings")
      .select("value")
      .eq("key", "admin_notify_email")
      .maybeSingle();
    const configured = (data?.value as { email?: string } | null)?.email;
    if (configured) return configured;
  } catch {
    // Fallback below
  }
  return process.env.CONTACT_TO_EMAIL || site.email;
}

async function logEmail({
  toEmail,
  subject,
  template,
  status,
  errorMessage,
}: {
  toEmail: string;
  subject: string;
  template: string;
  status: "SENT" | "FAILED" | "SKIPPED";
  errorMessage?: string;
}) {
  try {
    const db = getSupabaseAdmin();
    await db.from("email_logs").insert({
      to_email: toEmail,
      subject,
      template,
      status,
      error_message: errorMessage || null,
    });
  } catch (err) {
    console.error("Email log insert failed:", err);
  }
}

export async function sendTransactionalEmail({
  to,
  subject,
  text,
  html,
  template,
}: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  template: string;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !from) {
    await logEmail({
      toEmail: to,
      subject,
      template,
      status: "SKIPPED",
      errorMessage: "RESEND_API_KEY or CONTACT_FROM_EMAIL not configured.",
    });
    return { ok: false, skipped: true, error: "Email service not configured." };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text,
        ...(html ? { html } : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => `HTTP ${res.status}`);
      await logEmail({
        toEmail: to,
        subject,
        template,
        status: "FAILED",
        errorMessage: errText.slice(0, 500),
      });
      return { ok: false, error: errText };
    }

    await logEmail({ toEmail: to, subject, template, status: "SENT" });
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error";
    await logEmail({
      toEmail: to,
      subject,
      template,
      status: "FAILED",
      errorMessage: message.slice(0, 500),
    });
    return { ok: false, error: message };
  }
}

export async function sendOtpEmail(to: string, fullName: string, otp: string) {
  return sendTransactionalEmail({
    to,
    template: "rater_otp",
    subject: "Dense AI — Your Email Verification Code",
    text: [
      `Hi ${fullName},`,
      "",
      `Your Dense AI verification code is: ${otp}`,
      "",
      "This code expires in 10 minutes. Do not share it with anyone.",
    ].join("\n"),
  });
}

export async function sendApplicationReceivedEmail(to: string, fullName: string) {
  return sendTransactionalEmail({
    to,
    template: "rater_application_received",
    subject: "Dense AI — Application Received",
    text: [
      `Hi ${fullName},`,
      "",
      "Application received! Thank you for submitting your Dense AI Freelancer / Rater profile.",
      "Our team is reviewing your qualifications and will email you once your verification is complete.",
      "",
      `Check status anytime: ${getAppBaseUrl()}/verification-status`,
    ].join("\n"),
  });
}

export async function sendAdminNewApplicationEmail({
  raterName,
  raterEmail,
  skills,
  linkedinUrl,
  applicationId,
}: {
  raterName: string;
  raterEmail: string;
  skills: string[];
  linkedinUrl: string;
  applicationId: string;
}) {
  const adminEmail = await getAdminNotifyEmail();
  const reviewUrl = `${getAppBaseUrl()}/admin?section=applications&review=${encodeURIComponent(applicationId)}`;

  return sendTransactionalEmail({
    to: adminEmail,
    template: "admin_new_rater_application",
    subject: `New Dense AI Rater Application — ${raterName}`,
    text: [
      "A new freelancer / rater application has been submitted for review.",
      "",
      `Name: ${raterName}`,
      `Email: ${raterEmail}`,
      `Skills: ${skills.join(", ") || "None listed"}`,
      `LinkedIn: ${linkedinUrl}`,
      "",
      `Review application: ${reviewUrl}`,
    ].join("\n"),
  });
}

export async function sendRaterApprovedEmail(to: string, fullName: string) {
  return sendTransactionalEmail({
    to,
    template: "rater_approved",
    subject: "Dense AI — Your Profile is Verified",
    text: [
      `Hi ${fullName},`,
      "",
      "Great news — your profile is verified! Welcome to Dense AI.",
      "You now have full access to your Rater Dashboard and open AI data projects.",
      "",
      `Open your dashboard: ${getAppBaseUrl()}/rater/dashboard`,
    ].join("\n"),
  });
}

export async function sendRaterDecisionEmail({
  to,
  fullName,
  status,
  reason,
}: {
  to: string;
  fullName: string;
  status: "REJECTED" | "NEEDS_MORE_INFO";
  reason: string;
}) {
  const isMoreInfo = status === "NEEDS_MORE_INFO";
  return sendTransactionalEmail({
    to,
    template: isMoreInfo ? "rater_needs_more_info" : "rater_rejected",
    subject: isMoreInfo
      ? "Dense AI — Additional Information Needed for Your Application"
      : "Dense AI — Application Status Update",
    text: [
      `Hi ${fullName},`,
      "",
      isMoreInfo
        ? "Our review team needs additional information before completing your verification:"
        : "Thank you for applying to Dense AI. Unfortunately, your application was not approved at this time:",
      "",
      reason,
      "",
      `Sign in to review or update your application: ${getAppBaseUrl()}/verification-status`,
    ].join("\n"),
  });
}

export async function sendProjectSelectedEmail({
  to,
  fullName,
  projectTitle,
}: {
  to: string;
  fullName: string;
  projectTitle: string;
}) {
  return sendTransactionalEmail({
    to,
    template: "rater_project_selected",
    subject: `Dense AI — You've been selected for "${projectTitle}"`,
    text: [
      `Hi ${fullName},`,
      "",
      `Congratulations! You have been selected and assigned to the project "${projectTitle}".`,
      "Log in to your Rater Dashboard to view active tasks and instructions.",
      "",
      `Go to dashboard: ${getAppBaseUrl()}/rater/dashboard?section=active-projects`,
    ].join("\n"),
  });
}
