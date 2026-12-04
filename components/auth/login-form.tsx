"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, LogOut, ShieldCheck } from "lucide-react";

export type SignedInUserSummary = {
  email: string;
  fullName: string;
  role: "ADMIN" | "RATER";
  dashboardHref: string;
  dashboardLabel: string;
};

export function LoginForm({
  nextPath,
  signedInUser: initialSignedInUser = null,
}: {
  nextPath?: string;
  signedInUser?: SignedInUserSummary | null;
}) {
  const router = useRouter();
  const [signedInUser, setSignedInUser] = useState<SignedInUserSummary | null>(
    initialSignedInUser
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogoutAndSwitch() {
    setLoggingOut(true);
    setError("");
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setSignedInUser(null);
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      const target =
        nextPath &&
        ((data.user?.role === "ADMIN" && nextPath.startsWith("/admin")) ||
          (data.user?.role === "RATER" &&
            data.user?.status === "APPROVED" &&
            nextPath.startsWith("/rater")))
          ? nextPath
          : data.redirectTo || "/";

      router.push(target);
      router.refresh();
    } catch {
      setError("Network error while logging in.");
    } finally {
      setLoading(false);
    }
  }

  if (signedInUser) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-ink sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue/10 text-blue dark:bg-cyan/10 dark:text-cyan">
          <ShieldCheck size={22} aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold text-ink dark:text-white">
          Already signed in
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/65">
          You are currently signed in as{" "}
          <strong className="text-ink dark:text-white">
            {signedInUser.fullName}
          </strong>{" "}
          (<span className="break-all">{signedInUser.email}</span> ·{" "}
          {signedInUser.role}).
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href={signedInUser.dashboardHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white focus-ring"
          >
            Continue to {signedInUser.dashboardLabel}{" "}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogoutAndSwitch}
            disabled={loggingOut}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-blue focus-ring disabled:opacity-60 dark:border-white/10 dark:text-white"
          >
            {loggingOut ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <LogOut size={16} aria-hidden="true" />
            )}
            Logout &amp; Sign in with another account
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-md rounded-3xl border border-border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-ink sm:p-8"
    >
      <h1 className="text-2xl font-semibold text-ink dark:text-white">
        Sign in to Dense AI
      </h1>
      <p className="mt-1.5 text-sm text-muted dark:text-white/60">
        Access your freelancer onboarding draft, rater dashboard, or admin
        panel.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="text-sm font-medium text-ink dark:text-white"
          >
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus-ring dark:border-white/10 dark:bg-navy dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="text-sm font-medium text-ink dark:text-white"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus-ring dark:border-white/10 dark:bg-navy dark:text-white"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {loading && <Loader2 size={16} className="animate-spin" />}
        Sign In <ArrowRight size={16} />
      </button>

      <p className="mt-5 text-center text-sm text-muted dark:text-white/60">
        New freelancer?{" "}
        <Link href="/join-as-freelancer" className="font-medium text-blue underline">
          Join as a Freelancer
        </Link>
      </p>
    </form>
  );
}
