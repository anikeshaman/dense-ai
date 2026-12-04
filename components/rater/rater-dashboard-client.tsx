"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Bell,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  FileText,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import type { AuthenticatedUser } from "@/lib/auth";
import { Pagination } from "@/components/ui/pagination";
import {
  NotificationRow,
  PaymentRow,
  RaterEarningsSection,
  RaterProfileSettingsSection,
  SupportTicketRow,
  TaskRow,
} from "@/components/rater/rater-sections";

type SectionKey =
  | "overview"
  | "projects"
  | "applications"
  | "active-projects"
  | "tasks"
  | "earnings"
  | "performance"
  | "profile"
  | "notifications"
  | "support";

type ProjectItem = {
  id: string;
  title: string;
  description: string;
  domain: string;
  required_skills: string[];
  languages: string[];
  pay_rate: number;
  duration: string;
  deadline: string | null;
  matchScore: number;
  matchedSkills: string[];
  applicationStatus: string | null;
};

type ApplicationItem = {
  id: string;
  status: string;
  note: string | null;
  created_at: string;
  project: {
    id: string;
    title: string;
    domain: string;
    pay_rate: number;
    duration: string;
    deadline: string | null;
    status: string;
  } | null;
};

type ActiveProjectItem = {
  id: string;
  assigned_at: string;
  totalTasks: number;
  pendingTasks: number;
  project: {
    id: string;
    title: string;
    description: string;
    domain: string;
    pay_rate: number;
    duration: string;
    deadline: string | null;
  } | null;
};

const navItems: { key: SectionKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "projects", label: "Available Projects", icon: Briefcase },
  { key: "applications", label: "My Applications", icon: FileText },
  { key: "active-projects", label: "Active Projects", icon: FolderKanban },
  { key: "tasks", label: "Tasks / Work Queue", icon: ClipboardList },
  { key: "earnings", label: "Earnings & Payments", icon: DollarSign },
  { key: "performance", label: "Performance & Feedback", icon: Award },
  { key: "profile", label: "Profile & Settings", icon: Settings },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "support", label: "Help / Support", icon: HelpCircle },
];

export function RaterDashboardClient({
  initialUser,
  initialSection = "overview",
}: {
  initialUser: AuthenticatedUser;
  initialSection?: string;
}) {
  const router = useRouter();
  const validKeys = new Set(navItems.map((n) => n.key));
  const [section, setSection] = useState<SectionKey>(
    validKeys.has(initialSection as SectionKey)
      ? (initialSection as SectionKey)
      : "overview"
  );
  const [mobileNav, setMobileNav] = useState(false);
  const [user, setUser] = useState<AuthenticatedUser>(initialUser);
  const [showWelcome, setShowWelcome] = useState(
    !initialUser.raterProfile?.verifiedBannerSeen
  );
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Overview / Shared data
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifPage, setNotifPage] = useState(1);
  const [notifTotalPages, setNotifTotalPages] = useState(1);
  const [notifTotal, setNotifTotal] = useState(0);

  // Available Projects
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [projPage, setProjPage] = useState(1);
  const [projTotalPages, setProjTotalPages] = useState(1);
  const [projTotal, setProjTotal] = useState(0);
  const [domainFilter, setDomainFilter] = useState("");
  const [langFilter, setLangFilter] = useState("");
  const [minPayFilter, setMinPayFilter] = useState("");
  const [durationFilter, setDurationFilter] = useState("");
  const [matchedOnly, setMatchedOnly] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [applyNote, setApplyNote] = useState("");
  const [applying, setApplying] = useState(false);

  // My Applications
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [appPage, setAppPage] = useState(1);
  const [appTotalPages, setAppTotalPages] = useState(1);
  const [appTotal, setAppTotal] = useState(0);

  // Active Projects
  const [activeProjects, setActiveProjects] = useState<ActiveProjectItem[]>([]);

  // Tasks
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [taskPage, setTaskPage] = useState(1);
  const [taskTotalPages, setTaskTotalPages] = useState(1);
  const [taskTotal, setTaskTotal] = useState(0);
  const [taskStatusFilter, setTaskStatusFilter] = useState("");
  const [editingTask, setEditingTask] = useState<TaskRow | null>(null);
  const [taskNotes, setTaskNotes] = useState("");

  // Earnings
  const [earningsSummary, setEarningsSummary] = useState<{
    totalEarned: number;
    pendingPayouts: number;
    paymentMethod: "BANK" | "UPI" | "PAYPAL" | null;
    paymentDetails: Record<string, string>;
  }>({
    totalEarned: 0,
    pendingPayouts: 0,
    paymentMethod: initialUser.raterProfile?.paymentMethod || null,
    paymentDetails: initialUser.raterProfile?.paymentDetails || {},
  });
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [payPage, setPayPage] = useState(1);
  const [payTotalPages, setPayTotalPages] = useState(1);
  const [payTotal, setPayTotal] = useState(0);

  // Support
  const [tickets, setTickets] = useState<SupportTicketRow[]>([]);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");

  function notify(type: "ok" | "err", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }

  const loadNotifications = useCallback(async (p = 1) => {
    const res = await fetch(`/api/rater/notifications?page=${p}&pageSize=10`);
    if (res.ok) {
      const d = await res.json();
      setNotifications(d.items || []);
      setUnreadCount(d.unreadCount || 0);
      setNotifPage(d.page || 1);
      setNotifTotalPages(d.totalPages || 1);
      setNotifTotal(d.total || 0);
    }
  }, []);

  const loadProjects = useCallback(
    async (p = 1) => {
      const qs = new URLSearchParams({
        page: String(p),
        pageSize: "6",
        ...(domainFilter ? { domain: domainFilter } : {}),
        ...(langFilter ? { language: langFilter } : {}),
        ...(minPayFilter ? { minPay: minPayFilter } : {}),
        ...(durationFilter ? { duration: durationFilter } : {}),
        ...(matchedOnly ? { matchedOnly: "true" } : {}),
      });
      const res = await fetch(`/api/rater/projects?${qs.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setProjects(d.items || []);
        setProjPage(d.page || 1);
        setProjTotalPages(d.totalPages || 1);
        setProjTotal(d.total || 0);
      }
    },
    [domainFilter, langFilter, minPayFilter, durationFilter, matchedOnly]
  );

  const loadApplications = useCallback(async (p = 1) => {
    const res = await fetch(`/api/rater/applications?page=${p}&pageSize=10`);
    if (res.ok) {
      const d = await res.json();
      setApplications(d.items || []);
      setAppPage(d.page || 1);
      setAppTotalPages(d.totalPages || 1);
      setAppTotal(d.total || 0);
    }
  }, []);

  const loadActiveProjects = useCallback(async () => {
    const res = await fetch("/api/rater/active-projects");
    if (res.ok) {
      const d = await res.json();
      setActiveProjects(d.items || []);
    }
  }, []);

  const loadTasks = useCallback(
    async (p = 1) => {
      const qs = new URLSearchParams({
        page: String(p),
        pageSize: "10",
        ...(taskStatusFilter ? { status: taskStatusFilter } : {}),
      });
      const res = await fetch(`/api/rater/tasks?${qs.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setTasks(d.items || []);
        setTaskPage(d.page || 1);
        setTaskTotalPages(d.totalPages || 1);
        setTaskTotal(d.total || 0);
      }
    },
    [taskStatusFilter]
  );

  const loadEarnings = useCallback(async (p = 1) => {
    const res = await fetch(`/api/rater/earnings?page=${p}&pageSize=10`);
    if (res.ok) {
      const d = await res.json();
      if (d.summary) setEarningsSummary(d.summary);
      setPayments(d.items || []);
      setPayPage(d.page || 1);
      setPayTotalPages(d.totalPages || 1);
      setPayTotal(d.total || 0);
    }
  }, []);

  const loadSupport = useCallback(async () => {
    const res = await fetch("/api/rater/support");
    if (res.ok) {
      const d = await res.json();
      setTickets(d.items || []);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadNotifications(1);
      void loadActiveProjects();
      void loadTasks(1);
      void loadEarnings(1);
      void loadProjects(1);
      void loadApplications(1);
      void loadSupport();
    }, 0);
    return () => clearTimeout(t);
  }, [
    loadNotifications,
    loadActiveProjects,
    loadTasks,
    loadEarnings,
    loadProjects,
    loadApplications,
    loadSupport,
  ]);

  async function dismissWelcomeBanner() {
    setShowWelcome(false);
    await fetch("/api/rater/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verifiedBannerSeen: true }),
    });
  }

  async function handleApply(e: FormEvent) {
    e.preventDefault();
    if (!selectedProject) return;
    setApplying(true);
    try {
      const res = await fetch(`/api/rater/projects/${selectedProject.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: applyNote }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify("err", d.message || "Could not apply.");
        return;
      }
      notify("ok", `Applied to "${selectedProject.title}".`);
      setSelectedProject(null);
      setApplyNote("");
      loadProjects(projPage);
      loadApplications(1);
    } finally {
      setApplying(false);
    }
  }

  async function updateTask(
    taskId: string,
    status: "TODO" | "IN_PROGRESS" | "SUBMITTED",
    submissionNotes?: string
  ) {
    const res = await fetch(`/api/rater/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, submissionNotes }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not update task.");
      return;
    }
    notify("ok", `Task updated to ${status}.`);
    setEditingTask(null);
    setTaskNotes("");
    loadTasks(taskPage);
    loadActiveProjects();
  }

  async function handleSaveProfile(payload: Record<string, unknown>) {
    const res = await fetch("/api/rater/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not update profile.");
      return;
    }
    const me = await fetch("/api/auth/me");
    if (me.ok) {
      const meData = await me.json();
      if (meData.user) setUser(meData.user);
    }
    notify("ok", "Profile updated.");
  }

  async function handleChangePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) {
    const res = await fetch("/api/rater/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not update password.");
      return false;
    }
    notify("ok", "Password updated.");
    return true;
  }

  async function handleSupportSubmit(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/rater/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject: ticketSubject, message: ticketMessage }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not submit ticket.");
      return;
    }
    setTicketSubject("");
    setTicketMessage("");
    notify("ok", "Support ticket submitted.");
    loadSupport();
  }

  async function markNotificationsRead(id?: string) {
    await fetch("/api/rater/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : {}),
    });
    loadNotifications(notifPage);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const pendingTasksCount = tasks.filter(
    (t) => t.status === "TODO" || t.status === "IN_PROGRESS"
  ).length;
  const reviewedTasks = tasks.filter((t) => t.status === "REVIEWED");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === "ok"
              ? "border-emerald-500/30 bg-emerald-600 text-white"
              : "border-red-500/30 bg-red-600 text-white"
          }`}
        >
          {toast.text}
        </div>
      )}

      {showWelcome && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-900 dark:text-emerald-200">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} className="shrink-0 text-emerald-500" />
            <span className="font-medium">
              Your profile is verified and created. Welcome to Dense AI!
            </span>
          </div>
          <button
            type="button"
            onClick={dismissWelcomeBanner}
            className="rounded-full border border-emerald-500/40 px-3 py-1 text-xs font-medium hover:bg-emerald-500/20"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-white px-4 py-4 sm:px-5 dark:border-white/10 dark:bg-ink">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNav((v) => !v)}
            className="shrink-0 rounded-lg border border-border p-2 lg:hidden dark:border-white/10"
            aria-label="Toggle dashboard menu"
          >
            {mobileNav ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-ink dark:text-white sm:text-xl">
                Rater Dashboard
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-300">
                <ShieldCheck size={13} /> Verified Rater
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
            className="relative rounded-full border border-border p-2.5 text-ink hover:border-blue focus-ring dark:border-white/10 dark:text-white"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue px-1 text-[10px] font-bold text-white">
                {unreadCount}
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
          } rounded-2xl border border-border bg-white p-3 lg:block dark:border-white/10 dark:bg-ink h-fit`}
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
                  {item.key === "notifications" && unreadCount > 0 && (
                    <span className="rounded-full bg-white/20 px-1.5 text-[11px]">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0">
          {section === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Active Projects" value={String(activeProjects.length)} />
                <StatCard label="Pending Tasks" value={String(pendingTasksCount)} />
                <StatCard
                  label="Total Earnings"
                  value={`$${earningsSummary.totalEarned.toFixed(2)}`}
                />
                <StatCard
                  label="Performance Score"
                  value={`${user.raterProfile?.qualityScore || 0}%`}
                />
              </div>

              <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-ink dark:text-white">
                    Recent Notifications
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSection("notifications")}
                    className="text-xs font-medium text-blue"
                  >
                    View all
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="mt-3 text-sm text-muted dark:text-white/60">
                    No notifications yet.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-border dark:divide-white/10">
                    {notifications.slice(0, 5).map((n) => (
                      <li key={n.id} className="py-3 text-sm">
                        <p className="font-medium text-ink dark:text-white">{n.title}</p>
                        <p className="text-xs text-muted dark:text-white/60">{n.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {section === "projects" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-border bg-white p-4 dark:border-white/10 dark:bg-ink">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <input
                    placeholder="Domain (e.g. Coding)"
                    value={domainFilter}
                    onChange={(e) => setDomainFilter(e.target.value)}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy"
                  />
                  <input
                    placeholder="Language (e.g. English)"
                    value={langFilter}
                    onChange={(e) => setLangFilter(e.target.value)}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy"
                  />
                  <input
                    type="number"
                    placeholder="Min Pay ($/hr)"
                    value={minPayFilter}
                    onChange={(e) => setMinPayFilter(e.target.value)}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy"
                  />
                  <input
                    placeholder="Duration"
                    value={durationFilter}
                    onChange={(e) => setDurationFilter(e.target.value)}
                    className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy"
                  />
                  <button
                    type="button"
                    onClick={() => loadProjects(1)}
                    className="rounded-lg bg-blue px-4 py-2 text-xs font-medium text-white"
                  >
                    Filter
                  </button>
                </div>
                <label className="mt-3 inline-flex items-center gap-2 text-xs text-muted dark:text-white/70">
                  <input
                    type="checkbox"
                    checked={matchedOnly}
                    onChange={(e) => setMatchedOnly(e.target.checked)}
                  />
                  Show only projects matching my skills
                </label>
              </div>

              {projects.length === 0 ? (
                <EmptyState text="No open projects match your current filters." />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-blue/10 px-2.5 py-0.5 text-[11px] font-medium text-blue dark:text-cyan">
                            {p.domain}
                          </span>
                          <span className="text-xs font-medium text-emerald-500">
                            {p.matchScore}% skill match
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-ink dark:text-white">
                          {p.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted dark:text-white/60">
                          {p.description}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-muted dark:text-white/60">
                          <span>Pay: ${p.pay_rate}/hr</span>
                          <span>·</span>
                          <span>Duration: {p.duration || "Flexible"}</span>
                          {p.languages?.length > 0 && (
                            <>
                              <span>·</span>
                              <span>Languages: {p.languages.join(", ")}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-border pt-3 dark:border-white/10">
                        <span className="text-xs font-medium text-muted dark:text-white/50">
                          {p.applicationStatus ? `Status: ${p.applicationStatus}` : "Open"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedProject(p)}
                          className="rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-ink"
                        >
                          {p.applicationStatus ? "View Details" : "View & Apply"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Pagination
                page={projPage}
                totalPages={projTotalPages}
                total={projTotal}
                onPageChange={loadProjects}
              />
            </div>
          )}

          {section === "applications" && (
            <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
              <h2 className="text-base font-semibold text-ink dark:text-white">
                My Project Applications
              </h2>
              {applications.length === 0 ? (
                <p className="mt-4 text-sm text-muted dark:text-white/60">
                  You haven&apos;t applied to any projects yet.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
                      <tr>
                        <th className="py-2 pr-4">Project</th>
                        <th className="py-2 pr-4">Domain</th>
                        <th className="py-2 pr-4">Pay</th>
                        <th className="py-2 pr-4">Status</th>
                        <th className="py-2">Applied</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border dark:divide-white/10">
                      {applications.map((a) => (
                        <tr key={a.id}>
                          <td className="py-3 pr-4 font-medium text-ink dark:text-white">
                            {a.project?.title || "Project"}
                          </td>
                          <td className="py-3 pr-4 text-xs text-muted dark:text-white/60">
                            {a.project?.domain}
                          </td>
                          <td className="py-3 pr-4 text-xs">
                            ${a.project?.pay_rate}/hr
                          </td>
                          <td className="py-3 pr-4">
                            <span className="rounded-full bg-blue/10 px-2.5 py-0.5 text-xs font-medium text-blue dark:text-cyan">
                              {a.status}
                            </span>
                          </td>
                          <td className="py-3 text-xs text-muted dark:text-white/60">
                            {new Date(a.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pagination
                page={appPage}
                totalPages={appTotalPages}
                total={appTotal}
                onPageChange={loadApplications}
              />
            </div>
          )}

          {section === "active-projects" && (
            <div className="space-y-4">
              {activeProjects.length === 0 ? (
                <EmptyState text="No active project assignments yet." />
              ) : (
                activeProjects.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-ink dark:text-white">
                          {a.project?.title}
                        </h3>
                        <p className="mt-1 text-xs text-muted dark:text-white/60">
                          {a.project?.domain} · ${a.project?.pay_rate}/hr ·{" "}
                          {a.project?.deadline
                            ? `Deadline: ${new Date(a.project.deadline).toLocaleDateString()}`
                            : "Ongoing"}
                        </p>
                      </div>
                      <div className="flex gap-3 text-xs">
                        <span className="rounded-full bg-soft px-3 py-1 dark:bg-white/5">
                          Total tasks: {a.totalTasks}
                        </span>
                        <span className="rounded-full bg-blue/10 px-3 py-1 text-blue dark:text-cyan">
                          Pending: {a.pendingTasks}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {section === "tasks" && (
            <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-ink dark:text-white">
                  Tasks / Work Queue
                </h2>
                <select
                  value={taskStatusFilter}
                  onChange={(e) => {
                    setTaskStatusFilter(e.target.value);
                    loadTasks(1);
                  }}
                  className="rounded-lg border border-border bg-white px-3 py-1.5 text-xs dark:border-white/10 dark:bg-navy"
                >
                  <option value="">All statuses</option>
                  <option value="TODO">To do</option>
                  <option value="IN_PROGRESS">In progress</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="REVIEWED">Reviewed</option>
                </select>
              </div>

              {tasks.length === 0 ? (
                <p className="mt-4 text-sm text-muted dark:text-white/60">
                  No tasks assigned yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {tasks.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl border border-border p-4 dark:border-white/10"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-blue">
                            {t.project?.title || "Project"}
                          </p>
                          <h3 className="font-medium text-ink dark:text-white">
                            {t.title}
                          </h3>
                          {t.instructions && (
                            <p className="mt-1 text-xs text-muted dark:text-white/60">
                              {t.instructions}
                            </p>
                          )}
                        </div>
                        <span className="rounded-full bg-soft px-2.5 py-0.5 text-xs font-medium dark:bg-white/5">
                          {t.status}
                        </span>
                      </div>

                      {t.status !== "REVIEWED" && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {t.status === "TODO" && (
                            <button
                              type="button"
                              onClick={() => updateTask(t.id, "IN_PROGRESS")}
                              className="rounded-full border border-border px-3 py-1 text-xs font-medium dark:border-white/10"
                            >
                              Start Task
                            </button>
                          )}
                          {(t.status === "TODO" || t.status === "IN_PROGRESS") && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTask(t);
                                setTaskNotes(t.submission_notes || "");
                              }}
                              className="rounded-full bg-blue px-3 py-1 text-xs font-medium text-white"
                            >
                              Submit Work
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <Pagination
                page={taskPage}
                totalPages={taskTotalPages}
                total={taskTotal}
                onPageChange={loadTasks}
              />
            </div>
          )}

          {section === "earnings" && (
            <RaterEarningsSection
              summary={earningsSummary}
              items={payments}
              page={payPage}
              totalPages={payTotalPages}
              total={payTotal}
              onPageChange={loadEarnings}
              onSavePaymentMethod={async (paymentMethod, paymentDetails) => {
                await handleSaveProfile({ paymentMethod, paymentDetails });
                loadEarnings(payPage);
              }}
            />
          )}

          {section === "performance" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <StatCard
                  label="Quality Score"
                  value={`${user.raterProfile?.qualityScore || 0}%`}
                />
                <StatCard
                  label="Accuracy"
                  value={`${user.raterProfile?.accuracyScore || 0}%`}
                />
              </div>

              <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
                <h2 className="text-base font-semibold text-ink dark:text-white">
                  Reviewer Feedback
                </h2>
                {reviewedTasks.length === 0 ? (
                  <p className="mt-4 text-sm text-muted dark:text-white/60">
                    No reviewed tasks yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {reviewedTasks.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl border border-border p-4 dark:border-white/10"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-ink dark:text-white">
                            {t.title}
                          </span>
                          <span className="text-xs font-semibold text-emerald-500">
                            Score: {t.quality_score ?? 0}%
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted dark:text-white/60">
                          {t.reviewer_feedback || "No written comments."}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {section === "profile" && (
            <RaterProfileSettingsSection
              user={user}
              onSaveProfile={handleSaveProfile}
              onChangePassword={handleChangePassword}
            />
          )}

          {section === "notifications" && (
            <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink dark:text-white">
                  Notifications
                </h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markNotificationsRead()}
                    className="text-xs font-medium text-blue"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="mt-4 text-sm text-muted dark:text-white/60">
                  No notifications.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-border dark:divide-white/10">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-start justify-between gap-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink dark:text-white">
                          {n.title}
                          {!n.is_read && (
                            <span className="ml-2 inline-block h-2 w-2 rounded-full bg-blue" />
                          )}
                        </p>
                        <p className="text-xs text-muted dark:text-white/60">
                          {n.message}
                        </p>
                      </div>
                      {!n.is_read && (
                        <button
                          type="button"
                          onClick={() => markNotificationsRead(n.id)}
                          className="shrink-0 text-xs text-blue"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <Pagination
                page={notifPage}
                totalPages={notifTotalPages}
                total={notifTotal}
                onPageChange={loadNotifications}
              />
            </div>
          )}

          {section === "support" && (
            <div className="space-y-6">
              <form
                onSubmit={handleSupportSubmit}
                className="space-y-4 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
              >
                <h2 className="text-base font-semibold text-ink dark:text-white">
                  Contact Support
                </h2>
                <input
                  required
                  placeholder="Subject"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-navy"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Describe your question or issue..."
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-navy"
                />
                <button
                  type="submit"
                  className="rounded-full bg-ink px-5 py-2.5 text-xs font-medium text-white dark:bg-white dark:text-ink"
                >
                  Submit Ticket
                </button>
              </form>

              <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
                <h3 className="text-base font-semibold text-ink dark:text-white">
                  Your Support Tickets
                </h3>
                {tickets.length === 0 ? (
                  <p className="mt-3 text-sm text-muted dark:text-white/60">
                    No support tickets yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {tickets.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl border border-border p-4 dark:border-white/10"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-ink dark:text-white">
                            {t.subject}
                          </span>
                          <span className="text-xs text-blue">{t.status}</span>
                        </div>
                        <p className="mt-1 text-xs text-muted dark:text-white/60">
                          {t.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Project Detail & Apply Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-medium text-blue">
                  {selectedProject.domain}
                </span>
                <h3 className="mt-1 text-xl font-semibold text-ink dark:text-white">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-lg p-1 text-muted hover:text-ink dark:text-white/60"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-white/70">
              {selectedProject.description}
            </p>
            <div className="mt-4 space-y-1 text-xs text-muted dark:text-white/60">
              <p>Pay rate: ${selectedProject.pay_rate}/hr</p>
              <p>Duration: {selectedProject.duration}</p>
              <p>
                Required skills:{" "}
                {selectedProject.required_skills?.join(", ") || "General"}
              </p>
              <p>
                Languages: {selectedProject.languages?.join(", ") || "Any"}
              </p>
            </div>

            {selectedProject.applicationStatus ? (
              <p className="mt-5 rounded-xl bg-blue/10 p-3 text-xs font-medium text-blue dark:text-cyan">
                You have already applied (Status: {selectedProject.applicationStatus}).
              </p>
            ) : (
              <form onSubmit={handleApply} className="mt-5 space-y-3">
                <textarea
                  rows={3}
                  placeholder="Optional note about your relevant experience..."
                  value={applyNote}
                  onChange={(e) => setApplyNote(e.target.value)}
                  className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy"
                />
                <button
                  type="submit"
                  disabled={applying}
                  className="w-full rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
                >
                  {applying ? "Submitting..." : "Apply to Project"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Submit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-3xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
            <h3 className="text-lg font-semibold text-ink dark:text-white">
              Submit Task: {editingTask.title}
            </h3>
            <textarea
              rows={4}
              placeholder="Add completion notes or deliverable summary..."
              value={taskNotes}
              onChange={(e) => setTaskNotes(e.target.value)}
              className="mt-4 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="rounded-full border border-border px-4 py-2 text-xs dark:border-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  updateTask(editingTask.id, "SUBMITTED", taskNotes)
                }
                className="rounded-full bg-blue px-4 py-2 text-xs font-medium text-white"
              >
                Confirm Submit
              </button>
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

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-8 text-center text-sm text-muted dark:border-white/10 dark:bg-ink dark:text-white/60">
      {text}
    </div>
  );
}
