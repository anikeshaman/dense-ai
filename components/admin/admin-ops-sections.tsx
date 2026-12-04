"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Pagination } from "@/components/ui/pagination";

export function AdminPaymentsSection({
  notify,
  onChanged,
}: {
  notify: (t: "ok" | "err", msg: string) => void;
  onChanged: () => void;
}) {
  const [items, setItems] = useState<
    {
      id: string;
      amount: number;
      currency: string;
      description: string;
      status: "PENDING" | "PAID";
      reference: string | null;
      created_at: string;
      rater?: { full_name: string; email: string } | null;
      project?: { title: string } | null;
    }[]
  >([]);
  const [raters, setRaters] = useState<{ user: { id: string; full_name: string; email: string } }[]>([]);
  const [projects, setProjects] = useState<{ id: string; title: string }[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [raterId, setRaterId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [amount, setAmount] = useState("100");
  const [description, setDescription] = useState("");

  const load = useCallback(async (p = 1) => {
    const [payRes, rRes, pRes] = await Promise.all([
      fetch(`/api/admin/payments?page=${p}&pageSize=10`),
      fetch("/api/admin/raters?status=APPROVED&page=1&pageSize=50"),
      fetch("/api/admin/projects?page=1&pageSize=50"),
    ]);
    if (payRes.ok) {
      const d = await payRes.json();
      setItems(d.items || []);
      setPage(d.page || 1);
      setTotalPages(d.totalPages || 1);
      setTotal(d.total || 0);
    }
    if (rRes.ok) setRaters((await rRes.json()).items || []);
    if (pRes.ok) setProjects((await pRes.json()).items || []);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void load(1);
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  async function createPayment(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        raterId,
        projectId: projectId || null,
        amount: Number(amount),
        description,
        status: "PENDING",
      }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not create payout.");
      return;
    }
    notify("ok", "Payout entry created.");
    setDescription("");
    load(1);
    onChanged();
  }

  async function markPaid(id: string) {
    const ref = window.prompt("Optional payout reference / transaction ID:") || "";
    const res = await fetch(`/api/admin/payments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID", reference: ref }),
    });
    if (res.ok) {
      notify("ok", "Payout marked as paid.");
      load(page);
      onChanged();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={createPayment} className="space-y-4 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
        <h2 className="text-base font-semibold text-ink dark:text-white">
          Record Rater Earning / Payout
        </h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <select required value={raterId} onChange={(e) => setRaterId(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy">
            <option value="">Select Rater</option>
            {raters.map((r) => (
              <option key={r.user.id} value={r.user.id}>{r.user.full_name}</option>
            ))}
          </select>
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy">
            <option value="">Project (optional)</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
          <input type="number" step="0.01" min="1" required placeholder="Amount (USD)" value={amount} onChange={(e) => setAmount(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
        </div>
        <button type="submit" className="rounded-full bg-blue px-5 py-2 text-xs font-medium text-white">
          Add Payout Entry
        </button>
      </form>

      <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
        <h3 className="text-base font-semibold text-ink dark:text-white">
          Payouts Ledger
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
              <tr>
                <th className="py-2 pr-3">Rater</th>
                <th className="py-2 pr-3">Project / Note</th>
                <th className="py-2 pr-3">Amount</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/10">
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-ink dark:text-white">{p.rater?.full_name}</p>
                    <p className="text-xs text-muted dark:text-white/60">{p.rater?.email}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs">{p.project?.title || p.description || "—"}</td>
                  <td className="py-3 pr-3 font-medium">{p.currency} {Number(p.amount).toFixed(2)}</td>
                  <td className="py-3 pr-3 text-xs">{p.status}</td>
                  <td className="py-3 text-xs">
                    {p.status === "PENDING" ? (
                      <button type="button" onClick={() => markPaid(p.id)} className="rounded-full bg-emerald-600 px-3 py-1 font-medium text-white">
                        Mark Paid
                      </button>
                    ) : (
                      <span className="text-muted dark:text-white/50">{p.reference || "Paid"}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} total={total} onPageChange={load} />
      </div>
    </div>
  );
}

export function AdminLogsSection() {
  const [tab, setTab] = useState<"notifications" | "emails" | "audit">("notifications");
  const [notifs, setNotifs] = useState<{ id: string; title: string; message: string; is_read: boolean; created_at: string }[]>([]);
  const [emails, setEmails] = useState<{ id: string; to_email: string; subject: string; template: string; status: string; error_message: string | null; created_at: string }[]>([]);
  const [audits, setAudits] = useState<{ id: string; action: string; entity_type: string; entity_id: string; details: Record<string, unknown>; created_at: string; actor?: { full_name: string; email: string } | null }[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const load = useCallback(
    async (p = 1) => {
      const endpoint =
        tab === "notifications"
          ? `/api/admin/notifications?page=${p}&pageSize=10`
          : tab === "emails"
            ? `/api/admin/email-logs?page=${p}&pageSize=10`
            : `/api/admin/audit-logs?page=${p}&pageSize=10`;
      const res = await fetch(endpoint);
      if (res.ok) {
        const d = await res.json();
        if (tab === "notifications") setNotifs(d.items || []);
        if (tab === "emails") setEmails(d.items || []);
        if (tab === "audit") setAudits(d.items || []);
        setPage(d.page || 1);
        setTotalPages(d.totalPages || 1);
        setTotal(d.total || 0);
      }
    },
    [tab]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      void load(1);
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button type="button" onClick={() => setTab("notifications")} className={`rounded-full px-4 py-1.5 text-xs font-medium ${tab === "notifications" ? "bg-blue text-white" : "bg-soft dark:bg-white/5"}`}>
            In-App Notifications
          </button>
          <button type="button" onClick={() => setTab("emails")} className={`rounded-full px-4 py-1.5 text-xs font-medium ${tab === "emails" ? "bg-blue text-white" : "bg-soft dark:bg-white/5"}`}>
            Email Logs
          </button>
          <button type="button" onClick={() => setTab("audit")} className={`rounded-full px-4 py-1.5 text-xs font-medium ${tab === "audit" ? "bg-blue text-white" : "bg-soft dark:bg-white/5"}`}>
            Audit Log
          </button>
        </div>
        {tab === "notifications" && (
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/admin/notifications", { method: "PATCH", body: "{}" });
              load(page);
            }}
            className="text-xs font-medium text-blue"
          >
            Mark all read
          </button>
        )}
      </div>

      {tab === "notifications" && (
        <div className="divide-y divide-border dark:divide-white/10">
          {notifs.length === 0 ? (
            <p className="py-4 text-sm text-muted">No notifications.</p>
          ) : (
            notifs.map((n) => (
              <div key={n.id} className="py-3">
                <p className="text-sm font-medium text-ink dark:text-white">{n.title}</p>
                <p className="text-xs text-muted dark:text-white/60">{n.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "emails" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border uppercase text-muted dark:border-white/10">
              <tr>
                <th className="py-2 pr-3">Recipient</th>
                <th className="py-2 pr-3">Template / Subject</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/10">
              {emails.map((e) => (
                <tr key={e.id}>
                  <td className="py-2.5 pr-3">{e.to_email}</td>
                  <td className="py-2.5 pr-3">{e.template} — {e.subject}</td>
                  <td className="py-2.5 pr-3 font-medium">{e.status}</td>
                  <td className="py-2.5">{new Date(e.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "audit" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border uppercase text-muted dark:border-white/10">
              <tr>
                <th className="py-2 pr-3">Actor</th>
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">Entity</th>
                <th className="py-2">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/10">
              {audits.map((a) => (
                <tr key={a.id}>
                  <td className="py-2.5 pr-3">{a.actor?.email || "System"}</td>
                  <td className="py-2.5 pr-3 font-medium">{a.action}</td>
                  <td className="py-2.5 pr-3">{a.entity_type}:{a.entity_id.slice(0, 8)}</td>
                  <td className="py-2.5">{new Date(a.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} total={total} onPageChange={load} />
    </div>
  );
}

export function AdminSettingsSection({
  notify,
}: {
  notify: (t: "ok" | "err", msg: string) => void;
}) {
  const [adminEmail, setAdminEmail] = useState("");
  const [envOverride, setEnvOverride] = useState<string | null>(null);
  const [admins, setAdmins] = useState<{ id: string; full_name: string; email: string; created_at: string }[]>([]);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const load = useCallback(async () => {
    const [sRes, aRes] = await Promise.all([
      fetch("/api/admin/settings"),
      fetch("/api/admin/admins"),
    ]);
    if (sRes.ok) {
      const s = await sRes.json();
      setAdminEmail(s.adminNotifyEmail || "");
      setEnvOverride(s.envOverride || null);
    }
    if (aRes.ok) setAdmins((await aRes.json()).items || []);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  async function saveEmail(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminNotifyEmail: adminEmail }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not save settings.");
      return;
    }
    notify("ok", "Notification email updated.");
  }

  async function addAdmin(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: newName,
        email: newEmail,
        password: newPassword,
      }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not create admin.");
      return;
    }
    notify("ok", "New admin added.");
    setNewName("");
    setNewEmail("");
    setNewPassword("");
    load();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={saveEmail} className="space-y-3 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
        <h2 className="text-base font-semibold text-ink dark:text-white">
          Admin Notification Settings
        </h2>
        {envOverride && (
          <p className="text-xs text-amber-500">
            Note: `ADMIN_NOTIFY_EMAIL` env variable ({envOverride}) currently overrides the DB setting.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <input type="email" required value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} className="min-w-[260px] flex-1 rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <button type="submit" className="rounded-full bg-blue px-5 py-2 text-xs font-medium text-white">
            Save Email
          </button>
        </div>
      </form>

      <form onSubmit={addAdmin} className="space-y-4 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
        <h3 className="text-base font-semibold text-ink dark:text-white">
          Manage Administrators
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Full name" value={newName} onChange={(e) => setNewName(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <input required type="email" placeholder="Admin email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <input required type="password" minLength={8} placeholder="Password (min 8)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
        </div>
        <button type="submit" className="rounded-full bg-ink px-5 py-2 text-xs font-medium text-white dark:bg-white dark:text-ink">
          Add Admin User
        </button>

        <ul className="divide-y divide-border pt-2 text-sm dark:divide-white/10">
          {admins.map((a) => (
            <li key={a.id} className="flex justify-between py-2">
              <span>{a.full_name}</span>
              <span className="text-xs text-muted dark:text-white/60">{a.email}</span>
            </li>
          ))}
        </ul>
      </form>
    </div>
  );
}
