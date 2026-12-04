"use client";

import { FormEvent, useState } from "react";
import type { AuthenticatedUser } from "@/lib/auth";
import {
  raterDomainOptions,
  raterLanguageSuggestions,
  raterSkillSuggestions,
} from "@/lib/config";
import { TagInput } from "@/components/ui/tag-input";
import { Pagination } from "@/components/ui/pagination";

export type NotificationRow = {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

export type TaskRow = {
  id: string;
  title: string;
  instructions: string;
  status: "TODO" | "IN_PROGRESS" | "SUBMITTED" | "REVIEWED";
  submission_notes: string | null;
  quality_score: number | null;
  reviewer_feedback: string | null;
  due_date: string | null;
  created_at: string;
  project?: { id: string; title: string; domain?: string };
};

export type PaymentRow = {
  id: string;
  amount: number;
  currency: string;
  description: string;
  status: "PENDING" | "PAID";
  reference: string | null;
  paid_at: string | null;
  created_at: string;
  project?: { id: string; title: string } | null;
};

export type SupportTicketRow = {
  id: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
};

export function RaterEarningsSection({
  summary,
  items,
  page,
  totalPages,
  total,
  onPageChange,
  onSavePaymentMethod,
}: {
  summary: {
    totalEarned: number;
    pendingPayouts: number;
    paymentMethod: "BANK" | "UPI" | "PAYPAL" | null;
    paymentDetails: Record<string, string>;
  };
  items: PaymentRow[];
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (p: number) => void;
  onSavePaymentMethod: (
    method: "BANK" | "UPI" | "PAYPAL",
    details: Record<string, string>
  ) => Promise<void>;
}) {
  const [method, setMethod] = useState<"BANK" | "UPI" | "PAYPAL">(
    summary.paymentMethod || "UPI"
  );
  const [accountHolder, setAccountHolder] = useState(
    summary.paymentDetails?.accountHolder || ""
  );
  const [identifier, setIdentifier] = useState(
    summary.paymentDetails?.identifier || ""
  );
  const [bankCode, setBankCode] = useState(
    summary.paymentDetails?.bankCode || ""
  );
  const [saving, setSaving] = useState(false);

  async function submitMethod(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSavePaymentMethod(method, {
        accountHolder,
        identifier,
        bankCode,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
          <p className="text-xs font-medium uppercase tracking-wider text-muted dark:text-white/50">
            Total Earned (Paid)
          </p>
          <p className="mt-2 text-2xl font-semibold text-ink dark:text-white">
            ${summary.totalEarned.toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
          <p className="text-xs font-medium uppercase tracking-wider text-muted dark:text-white/50">
            Pending Payouts
          </p>
          <p className="mt-2 text-2xl font-semibold text-blue dark:text-cyan">
            ${summary.pendingPayouts.toFixed(2)}
          </p>
        </div>
      </div>

      <form
        onSubmit={submitMethod}
        className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
      >
        <h3 className="text-base font-semibold text-ink dark:text-white">
          Payout Method Details
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-muted dark:text-white/60">
              Method
            </label>
            <select
              value={method}
              onChange={(e) =>
                setMethod(e.target.value as "BANK" | "UPI" | "PAYPAL")
              }
              className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink dark:border-white/10 dark:bg-navy dark:text-white"
            >
              <option value="UPI">UPI</option>
              <option value="BANK">Bank Transfer</option>
              <option value="PAYPAL">PayPal</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted dark:text-white/60">
              Account Holder / Name
            </label>
            <input
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="Full name"
              className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink dark:border-white/10 dark:bg-navy dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted dark:text-white/60">
              {method === "UPI"
                ? "UPI ID"
                : method === "PAYPAL"
                  ? "PayPal Email"
                  : "Bank Account Number"}
            </label>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                method === "UPI"
                  ? "name@upi"
                  : method === "PAYPAL"
                    ? "you@example.com"
                    : "Account number"
              }
              className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink dark:border-white/10 dark:bg-navy dark:text-white"
            />
          </div>
          {method === "BANK" && (
            <div>
              <label className="text-xs font-medium text-muted dark:text-white/60">
                IFSC / Routing / SWIFT Code
              </label>
              <input
                value={bankCode}
                onChange={(e) => setBankCode(e.target.value)}
                placeholder="IFSC / SWIFT"
                className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink dark:border-white/10 dark:bg-navy dark:text-white"
              />
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 rounded-full bg-ink px-5 py-2 text-xs font-medium text-white disabled:opacity-60 dark:bg-white dark:text-ink"
        >
          {saving ? "Saving..." : "Save Payment Details"}
        </button>
      </form>

      <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
        <h3 className="text-base font-semibold text-ink dark:text-white">
          Earnings History
        </h3>
        {items.length === 0 ? (
          <p className="mt-4 text-sm text-muted dark:text-white/60">
            No payouts recorded yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
                <tr>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Project / Description</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border dark:divide-white/10">
                {items.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 text-xs text-muted dark:text-white/60">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4 text-ink dark:text-white">
                      {p.project?.title || p.description || "Project payout"}
                    </td>
                    <td className="py-3 pr-4 font-medium text-ink dark:text-white">
                      {p.currency} {Number(p.amount).toFixed(2)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          p.status === "PAID"
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-amber-500/10 text-amber-500"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-muted dark:text-white/60">
                      {p.reference || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
}

export function RaterProfileSettingsSection({
  user,
  onSaveProfile,
  onChangePassword,
}: {
  user: AuthenticatedUser;
  onSaveProfile: (payload: Record<string, unknown>) => Promise<void>;
  onChangePassword: (payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<boolean>;
}) {
  const p = user.raterProfile!;
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(p.phone);
  const [country, setCountry] = useState(p.country);
  const [cityState, setCityState] = useState(p.cityState);
  const [skills, setSkills] = useState<string[]>(p.skills);
  const [languages, setLanguages] = useState<string[]>(p.languages);
  const [domains, setDomains] = useState<string[]>(p.domains);
  const [education, setEducation] = useState(p.education);
  const [experienceYears, setExperienceYears] = useState(String(p.experienceYears));
  const [linkedinUrl, setLinkedinUrl] = useState(p.linkedinUrl);
  const [portfolioUrl, setPortfolioUrl] = useState(p.portfolioUrl || "");
  const [resumeUrl, setResumeUrl] = useState(p.resumeUrl || "");
  const [availabilityHours, setAvailabilityHours] = useState(String(p.availabilityHours));
  const [emailUpdates, setEmailUpdates] = useState(p.notificationPrefs.emailUpdates);
  const [projectAlerts, setProjectAlerts] = useState(p.notificationPrefs.projectAlerts);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  async function submitProfile(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile({
        fullName,
        phone,
        country,
        cityState,
        skills,
        languages,
        domains,
        education,
        experienceYears: Number(experienceYears || 0),
        linkedinUrl,
        portfolioUrl: portfolioUrl || null,
        resumeUrl: resumeUrl || null,
        availabilityHours: Number(availabilityHours || 20),
        notificationPrefs: { emailUpdates, projectAlerts },
      });
    } finally {
      setSaving(false);
    }
  }

  async function submitPassword(e: FormEvent) {
    e.preventDefault();
    setPwSaving(true);
    try {
      const ok = await onChangePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (ok) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={submitProfile}
        className="space-y-5 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
      >
        <h3 className="text-base font-semibold text-ink dark:text-white">
          Profile &amp; Preferences
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full Name" value={fullName} onChange={setFullName} />
          <Field label="Phone" value={phone} onChange={setPhone} />
          <Field label="Country" value={country} onChange={setCountry} />
          <Field label="City / State" value={cityState} onChange={setCityState} />
          <Field label="Education" value={education} onChange={setEducation} />
          <Field label="Experience (years)" type="number" value={experienceYears} onChange={setExperienceYears} />
          <Field label="LinkedIn URL" type="url" value={linkedinUrl} onChange={setLinkedinUrl} />
          <Field label="Portfolio / GitHub URL" type="url" value={portfolioUrl} onChange={setPortfolioUrl} />
          <Field label="Resume Link (optional)" type="url" value={resumeUrl} onChange={setResumeUrl} />
          <Field label="Availability (hrs/week)" type="number" value={availabilityHours} onChange={setAvailabilityHours} />
        </div>

        <TagInput
          label="Skills"
          values={skills}
          onChange={setSkills}
          suggestions={raterSkillSuggestions}
        />

        <TagInput
          label="Languages"
          values={languages}
          onChange={setLanguages}
          suggestions={raterLanguageSuggestions}
        />

        <div>
          <label className="text-sm font-medium text-ink dark:text-white">
            Domains
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {raterDomainOptions.map((d) => {
              const active = domains.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() =>
                    setDomains(
                      active ? domains.filter((x) => x !== d) : [...domains, d]
                    )
                  }
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    active
                      ? "border-blue bg-blue text-white"
                      : "border-border text-muted dark:border-white/10 dark:text-white/70"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-4 text-sm dark:border-white/10">
          <label className="flex items-center gap-2 text-ink dark:text-white">
            <input
              type="checkbox"
              checked={emailUpdates}
              onChange={(e) => setEmailUpdates(e.target.checked)}
            />
            Email updates on verification &amp; payouts
          </label>
          <label className="flex items-center gap-2 text-ink dark:text-white">
            <input
              type="checkbox"
              checked={projectAlerts}
              onChange={(e) => setProjectAlerts(e.target.checked)}
            />
            Alerts when matching AI projects open
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Profile Changes"}
        </button>
      </form>

      <form
        onSubmit={submitPassword}
        className="space-y-4 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
      >
        <h3 className="text-base font-semibold text-ink dark:text-white">
          Change Password
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Current Password" type="password" value={currentPassword} onChange={setCurrentPassword} />
          <Field label="New Password" type="password" value={newPassword} onChange={setNewPassword} />
          <Field label="Confirm Password" type="password" value={confirmPassword} onChange={setConfirmPassword} />
        </div>
        <button
          type="submit"
          disabled={pwSaving}
          className="rounded-full border border-border px-5 py-2 text-xs font-medium text-ink hover:border-ink disabled:opacity-60 dark:border-white/10 dark:text-white"
        >
          {pwSaving ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-medium text-muted dark:text-white/60">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink dark:border-white/10 dark:bg-navy dark:text-white"
      />
    </div>
  );
}
