"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type { AuthenticatedUser } from "@/lib/auth";
import { Pagination } from "@/components/ui/pagination";
import {
  AdminApplicantsSection,
  AdminJobRolesSection,
  AdminProjectsSection,
  AdminTasksSection,
} from "@/components/admin/admin-work-sections";
import {
  AdminLogsSection,
  AdminPaymentsSection,
  AdminSettingsSection,
} from "@/components/admin/admin-ops-sections";

type AdminSection =
  | "dashboard"
  | "applications"
  | "raters"
  | "job-roles"
  | "projects"
  | "applicants"
  | "tasks"
  | "payments"
  | "notifications"
  | "settings";

type ApplicationRow = {
  id: string;
  user_id: string;
  phone: string;
  country: string;
  city_state: string;
  skills: string[];
  languages: string[];
  education: string;
  experience_years: number;
  domains: string[];
  linkedin_url: string;
  portfolio_url: string | null;
  resume_url: string | null;
  availability_hours: number;
  expected_hourly_rate: number | null;
  status: string;
  rejection_reason: string | null;
  quality_score: number;
  submitted_at: string | null;
  activeProjectsCount?: number;
  user: {
    id: string;
    email: string;
    full_name: string;
    is_suspended: boolean;
    created_at: string;
  };
};

const navItems: { key: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "applications", label: "Rater Applications", icon: UserCheck },
  { key: "raters", label: "All Raters", icon: Users },
  { key: "job-roles", label: "Job Roles / Openings", icon: Briefcase },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "applicants", label: "Project Selection", icon: ClipboardCheck },
  { key: "tasks", label: "Task Management", icon: ClipboardCheck },
  { key: "payments", label: "Payments", icon: DollarSign },
  { key: "notifications", label: "Notifications & Logs", icon: Bell },
  { key: "settings", label: "Settings & Admins", icon: Settings },
];

export function AdminPanelClient({
  user,
  initialSection = "dashboard",
  initialReviewId,
  initialProjectId,
}: {
  user: AuthenticatedUser;
  initialSection?: string;
  initialReviewId?: string;
  initialProjectId?: string;
}) {
  const router = useRouter();
  const valid = new Set(navItems.map((n) => n.key));
  const [section, setSection] = useState<AdminSection>(
    valid.has(initialSection as AdminSection)
      ? (initialSection as AdminSection)
      : "dashboard"
  );
  const [mobileNav, setMobileNav] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId || "");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [stats, setStats] = useState({
    totalRaters: 0,
    approvedRaters: 0,
    pendingVerifications: 0,
    activeProjects: 0,
    openJobs: 0,
    pendingPayoutTotal: 0,
    unreadNotifications: 0,
  });

  // Applications
  const [apps, setApps] = useState<ApplicationRow[]>([]);
  const [appPage, setAppPage] = useState(1);
  const [appTotalPages, setAppTotalPages] = useState(1);
  const [appTotal, setAppTotal] = useState(0);
  const [appSearch, setAppSearch] = useState("");
  const [appStatus, setAppStatus] = useState("ALL");
  const [appSort, setAppSort] = useState("submitted_desc");
  const [reviewApp, setReviewApp] = useState<ApplicationRow | null>(null);
  const [decisionReason, setDecisionReason] = useState("");
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>([]);
  const [bulkApproving, setBulkApproving] = useState(false);

  // Raters
  const [raters, setRaters] = useState<ApplicationRow[]>([]);
  const [raterPage, setRaterPage] = useState(1);
  const [raterTotalPages, setRaterTotalPages] = useState(1);
  const [raterTotal, setRaterTotal] = useState(0);
  const [raterSearch, setRaterSearch] = useState("");
  const [raterStatus, setRaterStatus] = useState("ALL");
  const [viewRater, setViewRater] = useState<ApplicationRow | null>(null);

  function notify(type: "ok" | "err", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }

  const loadStats = useCallback(async () => {
    const res = await fetch("/api/admin/stats");
    if (res.ok) setStats(await res.json());
  }, []);

  const loadApps = useCallback(
    async (p = 1) => {
      const qs = new URLSearchParams({
        page: String(p),
        pageSize: "10",
        status: appStatus,
        search: appSearch,
        sort: appSort,
      });
      const res = await fetch(`/api/admin/applications?${qs.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setApps(d.items || []);
        setSelectedAppIds([]);
        setAppPage(d.page || 1);
        setAppTotalPages(d.totalPages || 1);
        setAppTotal(d.total || 0);
      }
    },
    [appStatus, appSearch, appSort]
  );

  const loadRaters = useCallback(
    async (p = 1) => {
      const qs = new URLSearchParams({
        page: String(p),
        pageSize: "10",
        status: raterStatus,
        search: raterSearch,
      });
      const res = await fetch(`/api/admin/raters?${qs.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setRaters(d.items || []);
        setRaterPage(d.page || 1);
        setRaterTotalPages(d.totalPages || 1);
        setRaterTotal(d.total || 0);
      }
    },
    [raterStatus, raterSearch]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      void loadStats();
      void loadApps(1);
      void loadRaters(1);
    }, 0);
    return () => clearTimeout(t);
  }, [loadStats, loadApps, loadRaters]);

  useEffect(() => {
    if (!initialReviewId) return;
    fetch(`/api/admin/applications/${initialReviewId}`).then(async (res) => {
      if (res.ok) {
        const d = await res.json();
        if (d.application) setReviewApp(d.application);
      }
    });
  }, [initialReviewId]);

  async function handleApplicationDecision(
    action: "APPROVE" | "REJECT" | "NEEDS_MORE_INFO"
  ) {
    if (!reviewApp) return;
    const res = await fetch(`/api/admin/applications/${reviewApp.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reason: decisionReason }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not process decision.");
      return;
    }
    notify("ok", `Application ${action.toLowerCase().replace(/_/g, " ")}.`);
    setReviewApp(null);
    setDecisionReason("");
    loadApps(appPage);
    loadRaters(raterPage);
    loadStats();
  }

  async function handleBulkApprove(mode: "SELECTED" | "ALL_SUBMITTED") {
    if (bulkApproving) return;
    if (mode === "SELECTED" && selectedAppIds.length === 0) return;

    const confirmText =
      mode === "ALL_SUBMITTED"
        ? `Approve all ${stats.pendingVerifications} pending rater applications and send confirmation emails in safe batches?`
        : `Approve ${selectedAppIds.length} selected application(s) and send confirmation emails?`;

    if (!window.confirm(confirmText)) return;

    setBulkApproving(true);
    let totalApproved = 0;
    let totalEmailFailures = 0;
    try {
      if (mode === "SELECTED") {
        const res = await fetch("/api/admin/applications/bulk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "SELECTED",
            applicationIds: selectedAppIds,
            batchSize: 20,
          }),
        });
        const d = await res.json().catch(() => ({}));
        if (!res.ok) {
          notify("err", d.message || "Bulk approval failed.");
          return;
        }
        totalApproved += d.processedCount || 0;
        totalEmailFailures += d.emailFailures || 0;
      } else {
        let remaining = stats.pendingVerifications || 1;
        while (remaining > 0) {
          const res = await fetch("/api/admin/applications/bulk", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "ALL_SUBMITTED", batchSize: 20 }),
          });
          const d = await res.json().catch(() => ({}));
          if (!res.ok) {
            notify("err", d.message || "Bulk approval stopped early.");
            break;
          }
          const processed = d.processedCount || 0;
          totalApproved += processed;
          totalEmailFailures += d.emailFailures || 0;
          remaining = d.remainingPending || 0;
          if (processed === 0) break;
          if (remaining > 0) {
            setToast({
              type: "ok",
              text: `Approved ${totalApproved} raters (${remaining} remaining)...`,
            });
          }
        }
      }

      if (totalApproved > 0) {
        const suffix =
          totalEmailFailures > 0
            ? ` (${totalEmailFailures} email(s) failed/skipped — check Email Logs)`
            : " and sent confirmation emails.";
        notify("ok", `Approved ${totalApproved} rater application(s)${suffix}`);
      } else {
        notify("err", "No eligible pending applications were approved.");
      }

      setSelectedAppIds([]);
      await Promise.all([loadApps(appPage), loadRaters(raterPage), loadStats()]);
    } finally {
      setBulkApproving(false);
    }
  }

  async function toggleSuspend(r: ApplicationRow) {
    const action = r.user.is_suspended ? "REACTIVATE" : "SUSPEND";
    const reason =
      action === "SUSPEND"
        ? window.prompt("Optional reason for suspension:") || ""
        : "";
    const res = await fetch(`/api/admin/raters/${r.user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reason }),
    });
    if (res.ok) {
      notify("ok", `Rater ${action.toLowerCase()}d.`);
      loadRaters(raterPage);
      loadStats();
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 left-4 right-4 z-50 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-sm ${
            toast.type === "ok"
              ? "border-emerald-500/30 bg-emerald-600 text-white"
              : "border-red-500/30 bg-red-600 text-white"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-white px-4 py-4 sm:px-5 dark:border-white/10 dark:bg-ink">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNav((v) => !v)}
            className="shrink-0 rounded-lg border border-border p-2 lg:hidden dark:border-white/10"
            aria-label="Toggle admin menu"
          >
            {mobileNav ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-ink dark:text-white sm:text-xl">
                Dense AI Admin Panel
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-violet/10 px-2.5 py-0.5 text-xs font-medium text-violet dark:text-cyan">
                <Shield size={12} /> ADMIN
              </span>
            </div>
            <p className="truncate text-xs text-muted dark:text-white/60">
              {user.fullName} · {user.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSection("notifications")}
            className="relative rounded-full border border-border p-2.5 text-ink hover:border-blue dark:border-white/10 dark:text-white"
            aria-label="Admin notifications"
          >
            <Bell size={18} />
            {stats.unreadNotifications > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue px-1 text-[10px] font-bold text-white">
                {stats.unreadNotifications}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-xs font-medium text-muted hover:text-ink dark:border-white/10 dark:text-white/70"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside
          className={`${
            mobileNav ? "block" : "hidden"
          } h-fit rounded-2xl border border-border bg-white p-3 lg:block dark:border-white/10 dark:bg-ink`}
        >
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setSection(item.key);
                    setMobileNav(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue text-white"
                      : "text-muted hover:bg-soft hover:text-ink dark:text-white/70 dark:hover:bg-white/5 dark:hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={16} />
                    {item.label}
                  </span>
                  {item.key === "applications" && stats.pendingVerifications > 0 && (
                    <span className="rounded-full bg-amber-500/20 px-1.5 text-[11px] text-amber-500">
                      {stats.pendingVerifications}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0">
          {section === "dashboard" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard label="Total Raters" value={String(stats.totalRaters)} />
                <StatCard label="Verified Raters" value={String(stats.approvedRaters)} />
                <StatCard label="Pending Verifications" value={String(stats.pendingVerifications)} />
                <StatCard label="Active Projects" value={String(stats.activeProjects)} />
                <StatCard label="Open Job Roles" value={String(stats.openJobs)} />
                <StatCard label="Pending Payouts" value={`$${stats.pendingPayoutTotal.toFixed(2)}`} />
              </div>

              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => setSection("applications")} className="rounded-full bg-blue px-5 py-2.5 text-xs font-medium text-white">
                  Review Applications ({stats.pendingVerifications})
                </button>
                <button type="button" onClick={() => setSection("projects")} className="rounded-full border border-border px-5 py-2.5 text-xs font-medium dark:border-white/10">
                  Manage Projects
                </button>
                <button type="button" onClick={() => setSection("job-roles")} className="rounded-full border border-border px-5 py-2.5 text-xs font-medium dark:border-white/10">
                  Manage Job Roles
                </button>
              </div>
            </div>
          )}

          {section === "applications" && (
            <div className="rounded-2xl border border-border bg-white p-4 sm:p-6 dark:border-white/10 dark:bg-ink">
              <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  placeholder="Search name, email, skill..."
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy"
                />
                <select
                  value={appStatus}
                  onChange={(e) => setAppStatus(e.target.value)}
                  className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy"
                >
                  <option value="ALL">All submitted/reviewed</option>
                  <option value="SUBMITTED">Pending Review (SUBMITTED)</option>
                  <option value="NEEDS_MORE_INFO">Needs More Info</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                </select>
                <select
                  value={appSort}
                  onChange={(e) => setAppSort(e.target.value)}
                  className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy"
                >
                  <option value="submitted_desc">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="experience_desc">Most experienced</option>
                </select>
                <button
                  type="button"
                  onClick={() => loadApps(1)}
                  className="rounded-lg bg-blue px-4 py-2 text-xs font-medium text-white"
                >
                  Apply
                </button>
              </div>

              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted dark:text-white/60">
                  Select pending (SUBMITTED) applications to bulk-approve with throttled confirmation emails.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {selectedAppIds.length > 0 && (
                    <button
                      type="button"
                      disabled={bulkApproving}
                      onClick={() => handleBulkApprove("SELECTED")}
                      className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {bulkApproving
                        ? "Approving..."
                        : `Approve Selected (${selectedAppIds.length})`}
                    </button>
                  )}
                  {stats.pendingVerifications > 0 && (
                    <button
                      type="button"
                      disabled={bulkApproving}
                      onClick={() => handleBulkApprove("ALL_SUBMITTED")}
                      className="rounded-lg border border-emerald-600/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-300"
                    >
                      {bulkApproving
                        ? "Approving..."
                        : `Approve All Pending (${stats.pendingVerifications})`}
                    </button>
                  )}
                </div>
              </div>

              {apps.length === 0 ? (
                <p className="text-sm text-muted dark:text-white/60">
                  No applications match your filter.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
                      <tr>
                        <th className="w-8 py-2 pr-2">
                          {(() => {
                            const pendingOnPage = apps.filter(
                              (row) => row.status === "SUBMITTED"
                            );
                            const allSelected =
                              pendingOnPage.length > 0 &&
                              pendingOnPage.every((row) =>
                                selectedAppIds.includes(row.id)
                              );
                            return (
                              <input
                                type="checkbox"
                                aria-label="Select all pending applications on page"
                                disabled={pendingOnPage.length === 0 || bulkApproving}
                                checked={allSelected}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedAppIds(pendingOnPage.map((row) => row.id));
                                  } else {
                                    setSelectedAppIds([]);
                                  }
                                }}
                                className="h-3.5 w-3.5 rounded border-border"
                              />
                            );
                          })()}
                        </th>
                        <th className="py-2 pr-3">Rater</th>
                        <th className="py-2 pr-3">Skills</th>
                        <th className="py-2 pr-3">Exp</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border dark:divide-white/10">
                      {apps.map((a) => (
                        <tr key={a.id}>
                          <td className="py-3 pr-2">
                            <input
                              type="checkbox"
                              aria-label={`Select ${a.user?.full_name || a.user?.email || "application"}`}
                              disabled={a.status !== "SUBMITTED" || bulkApproving}
                              checked={selectedAppIds.includes(a.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedAppIds((prev) =>
                                    prev.includes(a.id) ? prev : [...prev, a.id]
                                  );
                                } else {
                                  setSelectedAppIds((prev) =>
                                    prev.filter((item) => item !== a.id)
                                  );
                                }
                              }}
                              className="h-3.5 w-3.5 rounded border-border disabled:opacity-30"
                            />
                          </td>
                          <td className="py-3 pr-3">
                            <p className="font-medium text-ink dark:text-white">
                              {a.user?.full_name}
                            </p>
                            <p className="text-xs text-muted dark:text-white/60">
                              {a.user?.email}
                            </p>
                          </td>
                          <td className="py-3 pr-3 text-xs">
                            {(a.skills || []).slice(0, 4).join(", ")}
                          </td>
                          <td className="py-3 pr-3 text-xs">{a.experience_years}y</td>
                          <td className="py-3 pr-3">
                            <span className="rounded-full bg-blue/10 px-2.5 py-0.5 text-xs font-medium text-blue dark:text-cyan">
                              {a.status}
                            </span>
                          </td>
                          <td className="py-3 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setReviewApp(a);
                                setDecisionReason(a.rejection_reason || "");
                              }}
                              className="rounded-full bg-ink px-3 py-1 font-medium text-white dark:bg-white dark:text-ink"
                            >
                              Review
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pagination page={appPage} totalPages={appTotalPages} total={appTotal} onPageChange={loadApps} />
            </div>
          )}

          {section === "raters" && (
            <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
              <div className="mb-4 grid gap-3 sm:grid-cols-3">
                <input
                  placeholder="Search rater..."
                  value={raterSearch}
                  onChange={(e) => setRaterSearch(e.target.value)}
                  className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy"
                />
                <select
                  value={raterStatus}
                  onChange={(e) => setRaterStatus(e.target.value)}
                  className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy"
                >
                  <option value="ALL">All statuses</option>
                  <option value="APPROVED">Approved</option>
                  <option value="SUBMITTED">Pending Review</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
                <button type="button" onClick={() => loadRaters(1)} className="rounded-lg bg-blue px-4 py-2 text-xs font-medium text-white">
                  Filter
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
                    <tr>
                      <th className="py-2 pr-3">Rater</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Rating</th>
                      <th className="py-2 pr-3">Active Projects</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border dark:divide-white/10">
                    {raters.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 pr-3">
                          <p className="font-medium text-ink dark:text-white">{r.user?.full_name}</p>
                          <p className="text-xs text-muted dark:text-white/60">{r.user?.email}</p>
                        </td>
                        <td className="py-3 pr-3 text-xs">
                          {r.user?.is_suspended ? "SUSPENDED" : r.status}
                        </td>
                        <td className="py-3 pr-3 text-xs">{r.quality_score}%</td>
                        <td className="py-3 pr-3 text-xs">{r.activeProjectsCount || 0}</td>
                        <td className="py-3 text-xs">
                          <div className="flex gap-3">
                            <button type="button" onClick={() => setViewRater(r)} className="text-blue underline">
                              View Profile
                            </button>
                            <button type="button" onClick={() => toggleSuspend(r)} className={r.user?.is_suspended ? "text-emerald-500 underline" : "text-red-500 underline"}>
                              {r.user?.is_suspended ? "Reactivate" : "Suspend"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={raterPage} totalPages={raterTotalPages} total={raterTotal} onPageChange={loadRaters} />
            </div>
          )}

          {section === "job-roles" && (
            <AdminJobRolesSection notify={notify} onChanged={loadStats} />
          )}

          {section === "projects" && (
            <AdminProjectsSection
              notify={notify}
              onChanged={loadStats}
              onOpenApplicants={(pid) => {
                setSelectedProjectId(pid);
                setSection("applicants");
              }}
            />
          )}

          {section === "applicants" && (
            <AdminApplicantsSection
              initialProjectId={selectedProjectId}
              notify={notify}
            />
          )}

          {section === "tasks" && <AdminTasksSection notify={notify} />}

          {section === "payments" && (
            <AdminPaymentsSection notify={notify} onChanged={loadStats} />
          )}

          {section === "notifications" && <AdminLogsSection />}

          {section === "settings" && <AdminSettingsSection notify={notify} />}
        </div>
      </div>

      {/* Review Rater Application Modal */}
      {reviewApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-blue">{reviewApp.status}</p>
                <h3 className="text-xl font-semibold text-ink dark:text-white">
                  {reviewApp.user?.full_name}
                </h3>
                <p className="text-xs text-muted dark:text-white/60">
                  {reviewApp.user?.email} · {reviewApp.phone} · {reviewApp.city_state}, {reviewApp.country}
                </p>
              </div>
              <button type="button" onClick={() => setReviewApp(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-2xl bg-soft p-4 text-xs dark:bg-white/5">
              <p><strong>Skills:</strong> {(reviewApp.skills || []).join(", ")}</p>
              <p><strong>Languages:</strong> {(reviewApp.languages || []).join(", ")}</p>
              <p><strong>Domains:</strong> {(reviewApp.domains || []).join(", ")}</p>
              <p><strong>Education:</strong> {reviewApp.education}</p>
              <p><strong>Experience:</strong> {reviewApp.experience_years} years</p>
              <p><strong>Availability:</strong> {reviewApp.availability_hours} hrs/week</p>
              <p>
                <strong>LinkedIn:</strong>{" "}
                <a href={reviewApp.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-blue underline">
                  {reviewApp.linkedin_url}
                </a>
              </p>
              {reviewApp.portfolio_url && (
                <p>
                  <strong>Portfolio:</strong>{" "}
                  <a href={reviewApp.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-blue underline">
                    {reviewApp.portfolio_url}
                  </a>
                </p>
              )}
              {reviewApp.resume_url && (
                <p>
                  <strong>Resume:</strong>{" "}
                  <a href={reviewApp.resume_url} target="_blank" rel="noopener noreferrer" className="text-blue underline">
                    {reviewApp.resume_url}
                  </a>
                </p>
              )}
            </div>

            <textarea
              rows={3}
              placeholder="Reason / message (required for Reject or Request More Info)"
              value={decisionReason}
              onChange={(e) => setDecisionReason(e.target.value)}
              className="mt-4 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy"
            />

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => handleApplicationDecision("NEEDS_MORE_INFO")}
                className="rounded-full border border-amber-400 px-4 py-2 text-xs font-medium text-amber-600 dark:text-amber-300"
              >
                Request More Info
              </button>
              <button
                type="button"
                onClick={() => handleApplicationDecision("REJECT")}
                className="rounded-full border border-red-400 px-4 py-2 text-xs font-medium text-red-600 dark:text-red-300"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleApplicationDecision("APPROVE")}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-medium text-white"
              >
                <CheckCircle2 size={14} /> Approve &amp; Verify
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Rater Profile Modal */}
      {viewRater && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
            <div className="flex items-start justify-between">
              <h3 className="text-lg font-semibold text-ink dark:text-white">
                {viewRater.user?.full_name}
              </h3>
              <button type="button" onClick={() => setViewRater(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="mt-3 space-y-2 text-xs text-muted dark:text-white/70">
              <p>Email: {viewRater.user?.email}</p>
              <p>Status: {viewRater.user?.is_suspended ? "SUSPENDED" : viewRater.status}</p>
              <p>Skills: {(viewRater.skills || []).join(", ")}</p>
              <p>Languages: {(viewRater.languages || []).join(", ")}</p>
              <p>Quality Score: {viewRater.quality_score}%</p>
              <p>LinkedIn: {viewRater.linkedin_url}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
      <p className="text-xs font-medium uppercase tracking-wider text-muted dark:text-white/50">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold text-ink dark:text-white">
        {value}
      </p>
    </div>
  );
}
