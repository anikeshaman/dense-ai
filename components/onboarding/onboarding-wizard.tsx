"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  MailCheck,
  Save,
  ShieldCheck,
} from "lucide-react";
import {
  raterDomainOptions,
  raterLanguageSuggestions,
  raterSkillSuggestions,
} from "@/lib/config";
import { TagInput } from "@/components/ui/tag-input";
import { trackEvent } from "@/lib/analytics";
import type { AuthenticatedUser } from "@/lib/auth";

type Props = {
  initialUser: AuthenticatedUser | null;
};

const stepLabels = [
  "Basic details",
  "Email verification",
  "Professional profile",
  "Review & submit",
];

export function OnboardingWizard({ initialUser }: Props) {
  const profile = initialUser?.raterProfile;
  const startStep = !initialUser
    ? 1
    : profile?.status === "EMAIL_PENDING"
      ? 2
      : Math.min(4, Math.max(3, profile?.draftStep || 3));

  const [step, setStep] = useState<number>(startStep);
  const [submittedDone, setSubmittedDone] = useState(false);

  // Step 1
  const [fullName, setFullName] = useState(initialUser?.fullName || "");
  const [email, setEmail] = useState(initialUser?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [country, setCountry] = useState(profile?.country || "");
  const [cityState, setCityState] = useState(profile?.cityState || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Step 2
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(initialUser && profile?.status === "EMAIL_PENDING" ? 0 : 60);

  // Step 3
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [languages, setLanguages] = useState<string[]>(profile?.languages || ["English"]);
  const [education, setEducation] = useState(profile?.education || "");
  const [experienceYears, setExperienceYears] = useState<string>(
    profile?.experienceYears !== undefined ? String(profile.experienceYears) : "1"
  );
  const [domains, setDomains] = useState<string[]>(profile?.domains || []);
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedinUrl || "");
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolioUrl || "");
  const [resumeUrl, setResumeUrl] = useState(profile?.resumeUrl || "");
  const [availabilityHours, setAvailabilityHours] = useState<string>(
    profile?.availabilityHours ? String(profile.availabilityHours) : "20"
  );
  const [expectedHourlyRate, setExpectedHourlyRate] = useState<string>(
    profile?.expectedHourlyRate !== null && profile?.expectedHourlyRate !== undefined
      ? String(profile.expectedHourlyRate)
      : ""
  );

  // Step 4
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  async function handleStep1Submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          country,
          cityState,
          password,
          confirmPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Could not create account.");
        return;
      }
      setCooldown(data.cooldownSeconds ?? 60);
      setNotice(
        data.emailWarning
          ? data.emailWarning
          : "We sent a 6-digit verification code to your email (valid for 10 minutes)."
      );
      trackEvent("freelancer_email_registered");
      setStep(2);
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Invalid verification code.");
        return;
      }
      setNotice("Email verified! Complete your professional profile below.");
      trackEvent("freelancer_otp_verified");
      setStep(3);
    } catch {
      setError("Network error verifying code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (cooldown > 0) return;
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.retryAfterSeconds) setCooldown(data.retryAfterSeconds);
        setError(data.message || "Could not resend verification code.");
        return;
      }
      setCooldown(data.cooldownSeconds ?? 60);
      setNotice("A new 6-digit code has been sent to your email.");
    } catch {
      setError("Network error resending code.");
    } finally {
      setLoading(false);
    }
  }

  async function saveDraft(targetStep = 3): Promise<boolean> {
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding/draft", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          country,
          cityState,
          skills,
          languages,
          education,
          experienceYears: Number(experienceYears || 0),
          domains,
          linkedinUrl,
          portfolioUrl,
          resumeUrl,
          availabilityHours: Number(availabilityHours || 20),
          expectedHourlyRate: expectedHourlyRate === "" ? null : Number(expectedHourlyRate),
          draftStep: targetStep,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Could not save draft.");
        return false;
      }
      setNotice("Progress saved as draft. You can log back in anytime to resume.");
      return true;
    } catch {
      setError("Network error while saving draft.");
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleStep3Next(e: FormEvent) {
    e.preventDefault();
    if (skills.length === 0) {
      setError("Add at least one skill.");
      return;
    }
    if (languages.length === 0) {
      setError("Add at least one language.");
      return;
    }
    if (domains.length === 0) {
      setError("Select at least one domain expertise.");
      return;
    }
    if (!linkedinUrl.trim()) {
      setError("LinkedIn profile URL is required.");
      return;
    }
    const ok = await saveDraft(4);
    if (ok) {
      setNotice("");
      setStep(4);
    }
  }

  async function handleFinalSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!acceptedTerms) {
      setError("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/onboarding/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills,
          languages,
          education,
          experienceYears: Number(experienceYears || 0),
          domains,
          linkedinUrl,
          portfolioUrl,
          resumeUrl,
          availabilityHours: Number(availabilityHours || 20),
          expectedHourlyRate: expectedHourlyRate === "" ? null : Number(expectedHourlyRate),
          acceptedTerms: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Could not submit application.");
        return;
      }
      setSubmittedDone(true);
      trackEvent("freelancer_application_submitted", {
        domain_count: domains.length,
        skill_count: skills.length,
      });
    } catch {
      setError("Network error while submitting application.");
    } finally {
      setLoading(false);
    }
  }

  if (submittedDone) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-ink sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue/10 text-blue dark:bg-cyan/10 dark:text-cyan">
          <Clock size={28} />
        </div>
        <h2 className="mt-5 text-2xl font-semibold text-ink dark:text-white sm:text-3xl">
          Your application is under review
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted dark:text-white/60">
          Thank you, {fullName}. We&apos;ve received your freelancer profile and
          sent a confirmation email to <strong>{email}</strong>. Our team will
          review your qualifications and notify you once your profile is
          verified.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/verification-status"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white focus-ring dark:bg-white dark:text-ink"
          >
            View Verification Status <ArrowRight size={16} />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium text-ink focus-ring dark:border-white/10 dark:text-white"
          >
            Back to Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Progress Steps */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stepLabels.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const completed = step > num;
          return (
            <div
              key={label}
              className={`rounded-2xl border p-3.5 transition-colors ${
                active
                  ? "border-blue bg-blue/5 dark:border-cyan/60 dark:bg-cyan/10"
                  : completed
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-border bg-white dark:border-white/10 dark:bg-ink"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-medium">
                <span className={active ? "text-blue dark:text-cyan" : "text-muted dark:text-white/50"}>
                  Step 0{num}
                </span>
                {completed && <CheckCircle2 size={14} className="text-emerald-500" />}
              </div>
              <p className="mt-1 text-xs font-semibold text-ink dark:text-white">
                {label}
              </p>
            </div>
          );
        })}
      </div>

      {profile?.rejectionReason && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          <p className="font-semibold">Reviewer Feedback ({profile.status})</p>
          <p className="mt-1">{profile.rejectionReason}</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-6 flex items-start gap-2.5 rounded-2xl border border-blue/30 bg-blue/5 p-4 text-sm text-ink dark:border-cyan/30 dark:bg-cyan/10 dark:text-white"
        >
          <MailCheck size={18} className="mt-0.5 shrink-0 text-blue dark:text-cyan" />
          <span>{notice}</span>
        </div>
      )}

      <div className="rounded-3xl border border-border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-ink sm:p-8">
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-ink dark:text-white">
                Create your freelancer account
              </h2>
              <p className="mt-1 text-sm text-muted dark:text-white/60">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-blue underline">
                  Log in to resume your draft
                </Link>
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InputField label="Full name" required value={fullName} onChange={setFullName} placeholder="Jane Doe" />
              <InputField label="Email address" type="email" required value={email} onChange={setEmail} placeholder="jane@example.com" />
              <InputField label="Phone number" required value={phone} onChange={setPhone} placeholder="+91 98765 43210" />
              <InputField label="Country" required value={country} onChange={setCountry} placeholder="India" />
              <InputField label="State / City" required value={cityState} onChange={setCityState} placeholder="Bengaluru, Karnataka" full />
              <InputField label="Password (min 8 chars)" type="password" required value={password} onChange={setPassword} placeholder="••••••••" />
              <InputField label="Confirm password" type="password" required value={confirmPassword} onChange={setConfirmPassword} placeholder="••••••••" />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3.5 text-sm font-medium text-white disabled:opacity-60 sm:w-auto"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Continue &amp; Send Verification Code <ArrowRight size={16} />
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-ink dark:text-white">
                Verify your email address
              </h2>
              <p className="mt-1 text-sm text-muted dark:text-white/60">
                Enter the 6-digit code sent to <strong>{email}</strong>. Code
                expires in 10 minutes (max 5 attempts).
              </p>
            </div>

            <div className="max-w-xs">
              <label className="text-sm font-medium text-ink dark:text-white">
                6-digit OTP *
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="mt-1.5 w-full rounded-lg border border-border bg-white px-4 py-3 text-center text-lg font-semibold tracking-[0.35em] text-ink outline-none focus-ring dark:border-white/10 dark:bg-navy dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                Verify Email <ShieldCheck size={16} />
              </button>

              <button
                type="button"
                disabled={loading || cooldown > 0}
                onClick={handleResendOtp}
                className="rounded-full border border-border px-4 py-3 text-sm font-medium text-ink disabled:opacity-50 dark:border-white/10 dark:text-white"
              >
                {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleStep3Next} className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-ink dark:text-white">
                Professional profile &amp; qualifications
              </h2>
              <p className="mt-1 text-sm text-muted dark:text-white/60">
                Tell us about your expertise so we can match you with paid AI
                data projects.
              </p>
            </div>

            <TagInput
              label="Skills"
              required
              values={skills}
              onChange={setSkills}
              suggestions={raterSkillSuggestions}
              placeholder="e.g. Python, RLHF, Medical Annotation"
            />

            <TagInput
              label="Languages known"
              required
              values={languages}
              onChange={setLanguages}
              suggestions={raterLanguageSuggestions}
              placeholder="e.g. English, Hindi, Spanish"
            />

            <div>
              <label className="text-sm font-medium text-ink dark:text-white">
                Domain expertise *
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {raterDomainOptions.map((domain) => {
                  const selected = domains.includes(domain);
                  return (
                    <button
                      key={domain}
                      type="button"
                      onClick={() =>
                        setDomains(
                          selected
                            ? domains.filter((d) => d !== domain)
                            : [...domains, domain]
                        )
                      }
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? "border-blue bg-blue text-white"
                          : "border-border bg-soft text-ink hover:border-blue dark:border-white/10 dark:bg-white/5 dark:text-white/80"
                      }`}
                    >
                      {domain}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                label="Education"
                required
                value={education}
                onChange={setEducation}
                placeholder="B.Tech in Computer Science"
              />
              <InputField
                label="Work experience (years)"
                type="number"
                required
                value={experienceYears}
                onChange={setExperienceYears}
                placeholder="2"
              />
              <InputField
                label="LinkedIn profile URL"
                type="url"
                required
                value={linkedinUrl}
                onChange={setLinkedinUrl}
                placeholder="https://www.linkedin.com/in/your-handle"
                full
              />
              <InputField
                label="Portfolio / GitHub URL (optional)"
                type="url"
                value={portfolioUrl}
                onChange={setPortfolioUrl}
                placeholder="https://github.com/username"
              />
              <InputField
                label="Resume link (optional)"
                type="url"
                value={resumeUrl}
                onChange={setResumeUrl}
                placeholder="https://drive.google.com/..."
              />
              <InputField
                label="Availability (hours / week)"
                type="number"
                required
                value={availabilityHours}
                onChange={setAvailabilityHours}
                placeholder="20"
              />
              <InputField
                label="Expected hourly rate in USD (optional)"
                type="number"
                value={expectedHourlyRate}
                onChange={setExpectedHourlyRate}
                placeholder="25"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => saveDraft(3)}
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium text-ink hover:border-ink focus-ring dark:border-white/10 dark:text-white"
              >
                <Save size={15} /> Save Draft
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                Continue to Review <ArrowRight size={16} />
              </button>
            </div>
          </form>
        )}

        {step === 4 && (
          <form onSubmit={handleFinalSubmit} className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-ink dark:text-white">
                Review &amp; submit your application
              </h2>
              <p className="mt-1 text-sm text-muted dark:text-white/60">
                Verify your details before submitting for Dense AI verification.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-soft p-5 text-sm dark:border-white/10 dark:bg-white/5">
              <SummaryRow label="Name" value={fullName} />
              <SummaryRow label="Email" value={email} />
              <SummaryRow label="Location" value={`${cityState}, ${country}`} />
              <SummaryRow label="Phone" value={phone} />
              <SummaryRow label="Skills" value={skills.join(", ")} />
              <SummaryRow label="Languages" value={languages.join(", ")} />
              <SummaryRow label="Domains" value={domains.join(", ")} />
              <SummaryRow label="Education" value={education} />
              <SummaryRow label="Experience" value={`${experienceYears} years`} />
              <SummaryRow label="LinkedIn" value={linkedinUrl} />
              {portfolioUrl && <SummaryRow label="Portfolio / GitHub" value={portfolioUrl} />}
              {resumeUrl && <SummaryRow label="Resume Link" value={resumeUrl} />}
              <SummaryRow label="Availability" value={`${availabilityHours} hrs/week`} />
              {expectedHourlyRate && <SummaryRow label="Expected Rate" value={`$${expectedHourlyRate}/hr`} />}
            </div>

            <label className="flex items-start gap-3 text-sm text-muted dark:text-white/70">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-border text-blue focus:ring-blue"
              />
              <span>
                I confirm the information provided is accurate and agree to the{" "}
                <Link href="/terms" target="_blank" className="text-blue underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" target="_blank" className="text-blue underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium text-ink dark:border-white/10 dark:text-white"
              >
                <ArrowLeft size={15} /> Back to Edit
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-7 py-3 text-sm font-medium text-white disabled:opacity-60"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                Submit Application <CheckCircle2 size={16} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
  full,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="text-sm font-medium text-ink dark:text-white">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        step={type === "number" ? "any" : undefined}
        className="mt-1.5 w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus-ring dark:border-white/10 dark:bg-navy dark:text-white"
      />
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-border/60 pb-2.5 last:border-b-0 last:pb-0 sm:flex-row sm:justify-between dark:border-white/10">
      <span className="font-medium text-muted dark:text-white/60">{label}</span>
      <span className="break-all font-medium text-ink dark:text-white sm:text-right">
        {value}
      </span>
    </div>
  );
}
