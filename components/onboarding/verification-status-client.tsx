"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  LogOut,
  XCircle,
} from "lucide-react";
import type { AuthenticatedUser } from "@/lib/auth";

export function VerificationStatusClient({ user }: { user: AuthenticatedUser }) {
  const router = useRouter();
  const profile = user.raterProfile;
  const status = profile?.status || "EMAIL_PENDING";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const badge = {
    EMAIL_PENDING: {
      title: "Email Verification Required",
      desc: "Verify your 6-digit email OTP before completing your freelancer profile.",
      icon: Clock,
      tone: "text-amber-500 bg-amber-500/10",
    },
    EMAIL_VERIFIED: {
      title: "Draft In Progress",
      desc: "Your email is verified. Finish your professional profile and submit for review.",
      icon: Clock,
      tone: "text-blue bg-blue/10",
    },
    SUBMITTED: {
      title: "Application Under Review",
      desc: "Your application has been submitted and is currently being reviewed by the Dense AI team. You do not have project access until verified.",
      icon: Clock,
      tone: "text-blue bg-blue/10",
    },
    NEEDS_MORE_INFO: {
      title: "More Information Requested",
      desc: "Our review team requested updates to your application before verification can be completed.",
      icon: AlertTriangle,
      tone: "text-amber-500 bg-amber-500/10",
    },
    REJECTED: {
      title: "Application Not Approved",
      desc: "Your application was not approved. Review the feedback below; you can update your profile and resubmit.",
      icon: XCircle,
      tone: "text-red-500 bg-red-500/10",
    },
    APPROVED: {
      title: "Profile Verified",
      desc: "Your profile is verified and created. Welcome to Dense AI!",
      icon: CheckCircle2,
      tone: "text-emerald-500 bg-emerald-500/10",
    },
  }[status];

  const Icon = badge.icon;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-white p-8 shadow-sm dark:border-white/10 dark:bg-ink sm:p-10">
      <div className="flex items-start justify-between gap-4">
        <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${badge.tone}`}>
          <Icon size={24} />
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted hover:text-ink dark:border-white/10 dark:text-white/70"
        >
          <LogOut size={14} /> Logout
        </button>
      </div>

      <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-blue">
        Verification Status · {status.replace(/_/g, " ")}
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-ink dark:text-white sm:text-3xl">
        {badge.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted dark:text-white/60">
        {badge.desc}
      </p>

      {profile?.rejectionReason && (
        <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <p className="font-semibold">Reviewer Note</p>
          <p className="mt-1">{profile.rejectionReason}</p>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-border bg-soft p-4 text-sm dark:border-white/10 dark:bg-white/5">
        <p className="font-medium text-ink dark:text-white">{user.fullName}</p>
        <p className="text-xs text-muted dark:text-white/60">{user.email}</p>
        {profile?.skills && profile.skills.length > 0 && (
          <p className="mt-2 text-xs text-muted dark:text-white/60">
            Skills: {profile.skills.join(", ")}
          </p>
        )}
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        {(status === "EMAIL_PENDING" || status === "EMAIL_VERIFIED") && (
          <Link
            href="/join-as-freelancer"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white"
          >
            Continue Onboarding <ArrowRight size={16} />
          </Link>
        )}

        {(status === "REJECTED" || status === "NEEDS_MORE_INFO") && (
          <Link
            href="/join-as-freelancer?edit=1"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white"
          >
            Edit &amp; Resubmit Application <ArrowRight size={16} />
          </Link>
        )}

        {status === "APPROVED" && (
          <Link
            href="/rater/dashboard"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white"
          >
            Open Rater Dashboard <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </div>
  );
}
