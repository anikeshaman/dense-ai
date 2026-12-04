import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  paginationSchema,
  projectApplicantActionSchema,
} from "@/lib/validation";
import { createNotification } from "@/lib/notifications";
import { sendProjectSelectedEmail } from "@/lib/email";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id: projectId } = await params;
  const url = new URL(request.url);
  const { page, pageSize } = paginationSchema(url.searchParams);
  const skillFilter = url.searchParams.get("skill")?.trim().toLowerCase() || "";
  const minRating = Number(url.searchParams.get("minRating") || 0) || 0;
  const statusFilter = url.searchParams.get("status")?.trim() || "";

  const db = getSupabaseAdmin();
  const { data: apps, error } = await db
    .from("project_applications")
    .select(
      "id, status, note, created_at, rater_id, rater:users!project_applications_rater_id_fkey(id, full_name, email)"
    )
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { message: "Could not load applicants." },
      { status: 500 }
    );
  }

  const raterIds = (apps || []).map((a) => a.rater_id);
  const { data: profiles } = raterIds.length
    ? await db
        .from("rater_profiles")
        .select(
          "user_id, skills, languages, experience_years, domains, linkedin_url, quality_score, accuracy_score"
        )
        .in("user_id", raterIds)
    : { data: [] };

  const profileByUser = new Map(
    (profiles || []).map((p) => [p.user_id, p])
  );

  let rows = (apps || []).map((a) => {
    const rater = Array.isArray(a.rater) ? a.rater[0] : a.rater;
    const profile = profileByUser.get(a.rater_id) || null;
    return {
      ...a,
      rater,
      profile,
    };
  });

  if (statusFilter && statusFilter !== "ALL") {
    rows = rows.filter((r) => r.status === statusFilter);
  }
  if (skillFilter) {
    rows = rows.filter((r) =>
      (r.profile?.skills || []).some((s: string) =>
        s.toLowerCase().includes(skillFilter)
      )
    );
  }
  if (minRating > 0) {
    rows = rows.filter(
      (r) => Number(r.profile?.quality_score || 0) >= minRating
    );
  }

  const total = rows.length;
  const items = rows.slice((page - 1) * pageSize, page * pageSize);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const { id: projectId } = await params;
  const body = await request.json().catch(() => null);
  const parsed = projectApplicantActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid applicant decision." },
      { status: 400 }
    );
  }

  const { applicationId, status } = parsed.data;
  const db = getSupabaseAdmin();

  const { data: app } = await db
    .from("project_applications")
    .select(
      "id, project_id, rater_id, rater:users!project_applications_rater_id_fkey(id, full_name, email), project:projects(id, title)"
    )
    .eq("id", applicationId)
    .eq("project_id", projectId)
    .maybeSingle();

  if (!app) {
    return NextResponse.json(
      { message: "Application not found." },
      { status: 404 }
    );
  }

  const rater = Array.isArray(app.rater) ? app.rater[0] : app.rater;
  const project = Array.isArray(app.project) ? app.project[0] : app.project;

  const { error } = await db
    .from("project_applications")
    .update({
      status,
      reviewed_by: auth.user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", applicationId);

  if (error) {
    return NextResponse.json(
      { message: "Could not update applicant status." },
      { status: 500 }
    );
  }

  if (status === "SELECTED") {
    await db.from("project_assignments").upsert(
      {
        project_id: projectId,
        rater_id: app.rater_id,
        assigned_by: auth.user.id,
        status: "ACTIVE",
      },
      { onConflict: "project_id,rater_id" }
    );

    if (rater && project) {
      await Promise.all([
        createNotification({
          userId: rater.id,
          type: "PROJECT_SELECTED",
          title: "Selected for Project",
          message: `You were selected for "${project.title}".`,
          link: "/rater/dashboard?section=active-projects",
        }),
        sendProjectSelectedEmail({
          to: rater.email,
          fullName: rater.full_name,
          projectTitle: project.title,
        }),
      ]);
    }
  } else if (rater && project) {
    await createNotification({
      userId: rater.id,
      type: `PROJECT_${status}`,
      title:
        status === "SHORTLISTED"
          ? "Application Shortlisted"
          : "Project Application Update",
      message:
        status === "SHORTLISTED"
          ? `You were shortlisted for "${project.title}".`
          : `Your application for "${project.title}" was not selected.`,
      link: "/rater/dashboard?section=applications",
    });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: `PROJECT_APPLICANT_${status}`,
    entityType: "project_application",
    entityId: applicationId,
    details: { projectId, raterId: app.rater_id, status },
  });

  return NextResponse.json({ ok: true, status });
}
