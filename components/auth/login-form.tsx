"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
