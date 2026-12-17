"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { nav } from "@/lib/config";

type AuthSummary = {
  email: string;
  role: "ADMIN" | "RATER";
  status: string | null;
};

function hasSessionHintCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((part) => part.trim().startsWith("dense_ui_auth=1"));
}

function getDashboardMeta(authUser: AuthSummary) {
  if (authUser.role === "ADMIN") {
    return { href: "/admin", label: "Admin Panel" };
  }
  if (authUser.status === "APPROVED") {
    return { href: "/rater/dashboard", label: "Dashboard" };
  }
  return { href: "/verification-status", label: "Status" };
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthSummary | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function syncAuth() {
      if (!hasSessionHintCookie()) {
        if (active) setAuthUser(null);
        return;
      }

      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) {
          if (active) setAuthUser(null);
          return;
        }
        const data = await res.json().catch(() => null);
        if (!active) return;
        if (data?.user) {
          setAuthUser({
            email: data.user.email,
            role: data.user.role,
            status: data.user.raterProfile?.status ?? null,
          });
        } else {
          setAuthUser(null);
        }
      } catch {
        if (active) setAuthUser(null);
      }
    }

    syncAuth();
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setAuthUser(null);
      setOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const dashboard = authUser ? getDashboardMeta(authUser) : null;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-navy/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8 xl:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2 focus-ring">
          <Image
            src="/logo-mark.png"
            alt="Dense AI"
            width={44}
            height={44}
            className="h-9 w-9 object-contain sm:h-10 sm:w-10 lg:h-11 lg:w-11"
          />
          <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-ink dark:text-white">
            Dense AI
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-3 lg:flex xl:gap-5">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-[13px] font-medium text-muted transition-colors hover:text-ink focus-ring dark:text-white/60 dark:hover:text-white xl:text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex xl:gap-2.5">
          {dashboard ? (
            <>
              <Link
                href={dashboard.href}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-4 py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.02] focus-ring"
              >
                <LayoutDashboard size={15} aria-hidden="true" />
                {dashboard.label}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:text-ink focus-ring disabled:opacity-60 dark:border-white/10 dark:text-white/70 dark:hover:text-white"
              >
                <LogOut size={14} aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium text-muted transition-colors hover:text-ink focus-ring dark:text-white/70 dark:hover:text-white xl:px-3 xl:text-sm"
              >
                Login
              </Link>
              <Link
                href="/join-as-freelancer"
                className="whitespace-nowrap rounded-full border border-border bg-white px-3.5 py-2 text-[13px] font-medium text-ink transition-colors hover:border-ink focus-ring dark:border-white/15 dark:bg-ink dark:text-white dark:hover:border-white/40 xl:px-4 xl:text-sm"
              >
                Join as a Freelancer
              </Link>
              <Link
                href="/contact"
                className="whitespace-nowrap rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-4 py-2 text-[13px] font-medium text-white transition-transform hover:scale-[1.03] focus-ring xl:px-5 xl:py-2.5 xl:text-sm"
              >
                Collaborate With Us
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="rounded-md p-2 text-ink focus-ring lg:hidden dark:text-white"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div
        className={`overflow-hidden border-t border-border bg-white transition-[max-height] duration-300 ease-out dark:border-white/10 dark:bg-navy lg:hidden ${
          open ? "max-h-[calc(100dvh-4.25rem)] overflow-y-auto" : "max-h-0"
        }`}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1 px-4 py-4 sm:px-6">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-2.5 text-base font-medium text-ink focus-ring dark:text-white"
            >
              {item.label}
            </Link>
          ))}
          {dashboard ? (
            <>
              <Link
                href={dashboard.href}
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-5 py-3 text-center text-sm font-medium text-white focus-ring"
              >
                <LayoutDashboard size={15} aria-hidden="true" />
                {dashboard.label}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium text-muted focus-ring disabled:opacity-60 dark:border-white/10 dark:text-white/75"
              >
                <LogOut size={15} aria-hidden="true" />
                Logout ({authUser?.email})
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-2.5 text-base font-medium text-muted focus-ring dark:text-white/70"
              >
                Login
              </Link>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="mt-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-5 py-3 text-center text-sm font-medium text-white focus-ring"
              >
                Collaborate With Us
              </Link>
              <Link
                href="/join-as-freelancer"
                onClick={() => setOpen(false)}
                className="mt-2 rounded-full border border-border bg-white px-5 py-3 text-center text-sm font-medium text-ink focus-ring dark:border-white/15 dark:bg-ink dark:text-white"
              >
                Join as a Freelancer
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
