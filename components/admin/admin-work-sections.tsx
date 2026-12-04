"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Pagination } from "@/components/ui/pagination";

export type JobRoleRow = {
  id: string;
  title: string;
  description: string;
  required_skills: string[];
  languages: string[];
  domain: string;
  raters_needed: number;
  pay_rate: number;
  duration: string;
  deadline: string | null;
  status: "OPEN" | "CLOSED";
};

export type AdminProjectRow = {
  id: string;
  job_role_id: string | null;
  title: string;
  description: string;
  domain: string;
  required_skills: string[];
  languages: string[];
  pay_rate: number;
  duration: string;
  deadline: string | null;
  status: "DRAFT" | "ACTIVE" | "COMPLETED";
  job_role?: { id: string; title: string } | null;
};

type ApplicantRow = {
  id: string;
  status: string;
  note: string | null;
  created_at: string;
  rater_id: string;
  rater: { id: string; full_name: string; email: string } | null;
  profile: {
    skills: string[];
    languages: string[];
    experience_years: number;
    linkedin_url: string;
    quality_score: number;
  } | null;
};

type AdminTaskRow = {
  id: string;
  project_id: string;
  rater_id: string;
  title: string;
  instructions: string;
  status: string;
  submission_notes: string | null;
  quality_score: number | null;
  reviewer_feedback: string | null;
  project?: { id: string; title: string } | null;
  rater?: { id: string; full_name: string; email: string } | null;
};

export function AdminJobRolesSection({
  notify,
  onChanged,
}: {
  notify: (t: "ok" | "err", msg: string) => void;
  onChanged: () => void;
}) {
  const [items, setItems] = useState<JobRoleRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("Coding");
  const [description, setDescription] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [languagesText, setLanguagesText] = useState("English");
  const [ratersNeeded, setRatersNeeded] = useState("5");
  const [payRate, setPayRate] = useState("25");
  const [duration, setDuration] = useState("4 weeks");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<"OPEN" | "CLOSED">("OPEN");

  const load = useCallback(
    async (p = 1) => {
      const qs = new URLSearchParams({
        page: String(p),
        pageSize: "10",
        status: statusFilter,
        search,
      });
      const res = await fetch(`/api/admin/job-roles?${qs.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setItems(d.items || []);
        setPage(d.page || 1);
        setTotalPages(d.totalPages || 1);
        setTotal(d.total || 0);
      }
    },
    [statusFilter, search]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      void load(1);
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setDomain("Coding");
    setDescription("");
    setSkillsText("");
    setLanguagesText("English");
    setRatersNeeded("5");
    setPayRate("25");
    setDuration("4 weeks");
    setDeadline("");
    setStatus("OPEN");
  }

  async function saveRole(e: FormEvent) {
    e.preventDefault();
    const payload = {
      title,
      domain,
      description,
      requiredSkills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      languages: languagesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      ratersNeeded: Number(ratersNeeded || 1),
      payRate: Number(payRate || 0),
      duration,
      deadline: deadline ? new Date(deadline).toISOString() : null,
      status,
    };

    const res = await fetch(
      editingId ? `/api/admin/job-roles/${editingId}` : "/api/admin/job-roles",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not save job role.");
      return;
    }
    notify("ok", editingId ? "Job role updated." : "Job role created.");
    resetForm();
    load(page);
    onChanged();
  }

  async function toggleClose(role: JobRoleRow) {
    const next = role.status === "OPEN" ? "CLOSED" : "OPEN";
    const res = await fetch(`/api/admin/job-roles/${role.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      notify("ok", `Job role ${next.toLowerCase()}.`);
      load(page);
      onChanged();
    }
  }

  async function removeRole(id: string) {
    const res = await fetch(`/api/admin/job-roles/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("ok", "Job role deleted.");
      load(page);
      onChanged();
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={saveRole}
        className="space-y-4 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink dark:text-white">
            {editingId ? "Edit Job Role" : "Create Job Role / Opening"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-muted underline"
            >
              Cancel edit
            </button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Role title" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <input required placeholder="Domain (e.g. Coding)" value={domain} onChange={(e) => setDomain(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <input required placeholder="Duration (e.g. 4 weeks)" value={duration} onChange={(e) => setDuration(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <input placeholder="Skills (comma separated)" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <input placeholder="Languages (comma separated)" value={languagesText} onChange={(e) => setLanguagesText(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={1} placeholder="Raters needed" value={ratersNeeded} onChange={(e) => setRatersNeeded(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
            <input type="number" min={0} step="any" placeholder="Pay $/hr" value={payRate} onChange={(e) => setPayRate(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          </div>
          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <select value={status} onChange={(e) => setStatus(e.target.value as "OPEN" | "CLOSED")} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy">
            <option value="OPEN">OPEN</option>
            <option value="CLOSED">CLOSED</option>
          </select>
        </div>
        <textarea required rows={3} placeholder="Job role description & requirements" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-blue px-5 py-2 text-xs font-medium text-white">
          <Plus size={14} /> {editingId ? "Update Role" : "Create Role"}
        </button>
      </form>

      <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-ink dark:text-white">
            All Job Roles
          </h3>
          <div className="flex gap-2">
            <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-lg border border-border px-3 py-1.5 text-xs dark:border-white/10 dark:bg-navy" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-border px-3 py-1.5 text-xs dark:border-white/10 dark:bg-navy">
              <option value="ALL">All</option>
              <option value="OPEN">Open</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
              <tr>
                <th className="py-2 pr-3">Title</th>
                <th className="py-2 pr-3">Domain</th>
                <th className="py-2 pr-3">Needed / Rate</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/10">
              {items.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-3 font-medium text-ink dark:text-white">{r.title}</td>
                  <td className="py-3 pr-3 text-xs text-muted dark:text-white/60">{r.domain}</td>
                  <td className="py-3 pr-3 text-xs">{r.raters_needed} raters · ${r.pay_rate}/hr</td>
                  <td className="py-3 pr-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${r.status === "OPEN" ? "bg-emerald-500/10 text-emerald-500" : "bg-muted/10 text-muted"}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(r.id);
                          setTitle(r.title);
                          setDomain(r.domain);
                          setDescription(r.description);
                          setSkillsText((r.required_skills || []).join(", "));
                          setLanguagesText((r.languages || []).join(", "));
                          setRatersNeeded(String(r.raters_needed));
                          setPayRate(String(r.pay_rate));
                          setDuration(r.duration);
                          setDeadline(r.deadline ? r.deadline.slice(0, 10) : "");
                          setStatus(r.status);
                        }}
                        className="text-blue underline"
                      >
                        Edit
                      </button>
                      <button type="button" onClick={() => toggleClose(r)} className="text-amber-500 underline">
                        {r.status === "OPEN" ? "Close" : "Reopen"}
                      </button>
                      <button type="button" onClick={() => removeRole(r.id)} className="text-red-500" aria-label="Delete role">
                        <Trash2 size={14} />
                      </button>
                    </div>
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

export function AdminProjectsSection({
  notify,
  onOpenApplicants,
  onChanged,
}: {
  notify: (t: "ok" | "err", msg: string) => void;
  onOpenApplicants: (projectId: string) => void;
  onChanged: () => void;
}) {
  const [items, setItems] = useState<AdminProjectRow[]>([]);
  const [roles, setRoles] = useState<JobRoleRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [jobRoleId, setJobRoleId] = useState("");
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("LLM Evaluation");
  const [description, setDescription] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [languagesText, setLanguagesText] = useState("English");
  const [payRate, setPayRate] = useState("25");
  const [duration, setDuration] = useState("4 weeks");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "ACTIVE" | "COMPLETED">("ACTIVE");

  const load = useCallback(async (p = 1) => {
    const [projRes, roleRes] = await Promise.all([
      fetch(`/api/admin/projects?page=${p}&pageSize=10`),
      fetch("/api/admin/job-roles?page=1&pageSize=50"),
    ]);
    if (projRes.ok) {
      const d = await projRes.json();
      setItems(d.items || []);
      setPage(d.page || 1);
      setTotalPages(d.totalPages || 1);
      setTotal(d.total || 0);
    }
    if (roleRes.ok) {
      const r = await roleRes.json();
      setRoles(r.items || []);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void load(1);
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  function reset() {
    setEditingId(null);
    setJobRoleId("");
    setTitle("");
    setDomain("LLM Evaluation");
    setDescription("");
    setSkillsText("");
    setLanguagesText("English");
    setPayRate("25");
    setDuration("4 weeks");
    setDeadline("");
    setStatus("ACTIVE");
  }

  async function saveProject(e: FormEvent) {
    e.preventDefault();
    const payload = {
      jobRoleId: jobRoleId || null,
      title,
      domain,
      description,
      requiredSkills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      languages: languagesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      payRate: Number(payRate || 0),
      duration,
      deadline: deadline ? new Date(deadline).toISOString() : null,
      status,
    };

    const res = await fetch(
      editingId ? `/api/admin/projects/${editingId}` : "/api/admin/projects",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not save project.");
      return;
    }
    notify("ok", editingId ? "Project updated." : "Project created.");
    reset();
    load(page);
    onChanged();
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={saveProject}
        className="space-y-4 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink dark:text-white">
            {editingId ? "Edit Project" : "Create Project"}
          </h2>
          {editingId && (
            <button type="button" onClick={reset} className="text-xs text-muted underline">
              Cancel edit
            </button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Project title" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <input required placeholder="Domain" value={domain} onChange={(e) => setDomain(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <select value={jobRoleId} onChange={(e) => setJobRoleId(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy">
            <option value="">Link to Job Role (optional)</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
          <input placeholder="Required skills (comma separated)" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <input placeholder="Languages (comma separated)" value={languagesText} onChange={(e) => setLanguagesText(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={0} step="any" placeholder="Pay $/hr" value={payRate} onChange={(e) => setPayRate(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
            <input required placeholder="Duration" value={duration} onChange={(e) => setDuration(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          </div>
          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
          <select value={status} onChange={(e) => setStatus(e.target.value as "DRAFT" | "ACTIVE" | "COMPLETED")} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy">
            <option value="DRAFT">DRAFT</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>
        </div>
        <textarea required rows={3} placeholder="Project scope and instructions" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-blue px-5 py-2 text-xs font-medium text-white">
          <Plus size={14} /> {editingId ? "Update Project" : "Create Project"}
        </button>
      </form>

      <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
        <h3 className="text-base font-semibold text-ink dark:text-white">
          Projects List
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
              <tr>
                <th className="py-2 pr-3">Title</th>
                <th className="py-2 pr-3">Domain / Role</th>
                <th className="py-2 pr-3">Pay</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/10">
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-3 font-medium text-ink dark:text-white">{p.title}</td>
                  <td className="py-3 pr-3 text-xs text-muted dark:text-white/60">
                    {p.domain} {p.job_role ? `· ${p.job_role.title}` : ""}
                  </td>
                  <td className="py-3 pr-3 text-xs">${p.pay_rate}/hr</td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-blue/10 px-2.5 py-0.5 text-xs font-medium text-blue dark:text-cyan">
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 text-xs">
                    <div className="flex gap-3">
                      <button type="button" onClick={() => onOpenApplicants(p.id)} className="text-emerald-500 underline">
                        Applicants
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(p.id);
                          setJobRoleId(p.job_role_id || "");
                          setTitle(p.title);
                          setDomain(p.domain);
                          setDescription(p.description);
                          setSkillsText((p.required_skills || []).join(", "));
                          setLanguagesText((p.languages || []).join(", "));
                          setPayRate(String(p.pay_rate));
                          setDuration(p.duration);
                          setDeadline(p.deadline ? p.deadline.slice(0, 10) : "");
                          setStatus(p.status);
                        }}
                        className="text-blue underline"
                      >
                        Edit
                      </button>
                    </div>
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

export function AdminApplicantsSection({
  initialProjectId,
  notify,
}: {
  initialProjectId?: string;
  notify: (t: "ok" | "err", msg: string) => void;
}) {
  const [projects, setProjects] = useState<AdminProjectRow[]>([]);
  const [projectId, setProjectId] = useState(initialProjectId || "");
  const [applicants, setApplicants] = useState<ApplicantRow[]>([]);
  const [skillFilter, setSkillFilter] = useState("");
  const [minRating, setMinRating] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetch("/api/admin/projects?page=1&pageSize=50").then(async (res) => {
      if (res.ok) {
        const d = await res.json();
        const list = d.items || [];
        setProjects(list);
        if (!projectId && list.length > 0) {
          setProjectId(list[0].id);
        }
      }
    });
  }, [projectId]);

  const loadApplicants = useCallback(
    async (p = 1) => {
      if (!projectId) return;
      const qs = new URLSearchParams({
        page: String(p),
        pageSize: "10",
        ...(skillFilter ? { skill: skillFilter } : {}),
        ...(minRating ? { minRating } : {}),
      });
      const res = await fetch(
        `/api/admin/projects/${projectId}/applicants?${qs.toString()}`
      );
      if (res.ok) {
        const d = await res.json();
        setApplicants(d.items || []);
        setPage(d.page || 1);
        setTotalPages(d.totalPages || 1);
        setTotal(d.total || 0);
      }
    },
    [projectId, skillFilter, minRating]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      void loadApplicants(1);
    }, 0);
    return () => clearTimeout(t);
  }, [loadApplicants]);

  async function decide(
    applicationId: string,
    status: "SHORTLISTED" | "SELECTED" | "REJECTED"
  ) {
    const res = await fetch(`/api/admin/projects/${projectId}/applicants`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId, status }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Action failed.");
      return;
    }
    notify("ok", `Applicant marked ${status}.`);
    loadApplicants(page);
  }

  return (
    <div className="space-y-5 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
      <div className="grid gap-3 sm:grid-cols-4">
        <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy">
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        <input placeholder="Filter by skill..." value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy" />
        <input type="number" placeholder="Min quality score" value={minRating} onChange={(e) => setMinRating(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy" />
        <button type="button" onClick={() => loadApplicants(1)} className="rounded-lg bg-blue px-4 py-2 text-xs font-medium text-white">
          Filter Applicants
        </button>
      </div>

      {applicants.length === 0 ? (
        <p className="text-sm text-muted dark:text-white/60">
          No applicants found for this project.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
              <tr>
                <th className="py-2 pr-3">Rater</th>
                <th className="py-2 pr-3">Skills &amp; Score</th>
                <th className="py-2 pr-3">Note</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/10">
              {applicants.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-ink dark:text-white">{a.rater?.full_name}</p>
                    <p className="text-xs text-muted dark:text-white/60">{a.rater?.email}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <p>{(a.profile?.skills || []).join(", ")}</p>
                    <p className="text-muted dark:text-white/50">
                      Quality: {a.profile?.quality_score || 0}% · Exp: {a.profile?.experience_years || 0}y
                    </p>
                  </td>
                  <td className="py-3 pr-3 text-xs text-muted dark:text-white/60">
                    {a.note || "—"}
                  </td>
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-blue/10 px-2.5 py-0.5 text-xs font-medium text-blue dark:text-cyan">
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3 text-xs">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => decide(a.id, "SHORTLISTED")} className="rounded-full border border-blue/40 px-2.5 py-1 text-blue">
                        Shortlist
                      </button>
                      <button type="button" onClick={() => decide(a.id, "SELECTED")} className="rounded-full bg-emerald-600 px-2.5 py-1 font-medium text-white">
                        Select &amp; Assign
                      </button>
                      <button type="button" onClick={() => decide(a.id, "REJECTED")} className="rounded-full border border-red-400/40 px-2.5 py-1 text-red-500">
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} total={total} onPageChange={loadApplicants} />
    </div>
  );
}

export function AdminTasksSection({
  notify,
}: {
  notify: (t: "ok" | "err", msg: string) => void;
}) {
  const [tasks, setTasks] = useState<AdminTaskRow[]>([]);
  const [projects, setProjects] = useState<AdminProjectRow[]>([]);
  const [raters, setRaters] = useState<{ user: { id: string; full_name: string; email: string } }[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [projectId, setProjectId] = useState("");
  const [raterId, setRaterId] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [reviewing, setReviewing] = useState<AdminTaskRow | null>(null);
  const [score, setScore] = useState("95");
  const [feedback, setFeedback] = useState("");

  const load = useCallback(async (p = 1) => {
    const [tRes, pRes, rRes] = await Promise.all([
      fetch(`/api/admin/tasks?page=${p}&pageSize=10`),
      fetch("/api/admin/projects?page=1&pageSize=50"),
      fetch("/api/admin/raters?status=APPROVED&page=1&pageSize=50"),
    ]);
    if (tRes.ok) {
      const d = await tRes.json();
      setTasks(d.items || []);
      setPage(d.page || 1);
      setTotalPages(d.totalPages || 1);
      setTotal(d.total || 0);
    }
    if (pRes.ok) {
      const d = await pRes.json();
      setProjects(d.items || []);
    }
    if (rRes.ok) {
      const d = await rRes.json();
      setRaters(d.items || []);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void load(1);
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  async function assignTask(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId,
        raterId,
        title,
        instructions,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not assign task.");
      return;
    }
    notify("ok", "Task assigned.");
    setTitle("");
    setInstructions("");
    setDueDate("");
    load(1);
  }

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    if (!reviewing) return;
    const res = await fetch(`/api/admin/tasks/${reviewing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        qualityScore: Number(score),
        reviewerFeedback: feedback,
      }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify("err", d.message || "Could not submit review.");
      return;
    }
    notify("ok", "Task reviewed & quality score updated.");
    setReviewing(null);
    setFeedback("");
    load(page);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={assignTask}
        className="space-y-4 rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
      >
        <h2 className="text-base font-semibold text-ink dark:text-white">
          Assign Task to Rater
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <select required value={projectId} onChange={(e) => setProjectId(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy">
            <option value="">Select Project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
          <select required value={raterId} onChange={(e) => setRaterId(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy">
            <option value="">Select Approved Rater</option>
            {raters.map((r) => (
              <option key={r.user.id} value={r.user.id}>
                {r.user.full_name} ({r.user.email})
              </option>
            ))}
          </select>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
        </div>
        <input required placeholder="Task title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
        <textarea rows={2} placeholder="Task instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
        <button type="submit" className="rounded-full bg-blue px-5 py-2 text-xs font-medium text-white">
          Assign Task
        </button>
      </form>

      <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
        <h3 className="text-base font-semibold text-ink dark:text-white">
          Tasks &amp; Submissions
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
              <tr>
                <th className="py-2 pr-3">Task</th>
                <th className="py-2 pr-3">Rater</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Score</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/10">
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-ink dark:text-white">{t.title}</p>
                    <p className="text-xs text-muted dark:text-white/60">{t.project?.title}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs">{t.rater?.full_name}</td>
                  <td className="py-3 pr-3 text-xs">{t.status}</td>
                  <td className="py-3 pr-3 text-xs">{t.quality_score !== null ? `${t.quality_score}%` : "—"}</td>
                  <td className="py-3 text-xs">
                    <button type="button" onClick={() => setReviewing(t)} className="text-blue underline">
                      Review / Score
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} total={total} onPageChange={load} />
      </div>

      {reviewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={submitReview} className="w-full max-w-md space-y-4 rounded-3xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
            <h3 className="text-lg font-semibold text-ink dark:text-white">
              Review: {reviewing.title}
            </h3>
            {reviewing.submission_notes && (
              <div className="rounded-xl bg-soft p-3 text-xs dark:bg-white/5">
                <p className="font-semibold">Rater submission notes:</p>
                <p className="mt-1">{reviewing.submission_notes}</p>
              </div>
            )}
            <div>
              <label className="text-xs font-medium">Quality Score (0-100)</label>
              <input type="number" min={0} max={100} required value={score} onChange={(e) => setScore(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
            </div>
            <div>
              <label className="text-xs font-medium">Reviewer Feedback</label>
              <textarea rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReviewing(null)} className="rounded-full border border-border px-4 py-2 text-xs dark:border-white/10">Cancel</button>
              <button type="submit" className="rounded-full bg-blue px-4 py-2 text-xs font-medium text-white">Save Review</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
