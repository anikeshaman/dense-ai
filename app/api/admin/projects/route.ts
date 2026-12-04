import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { paginationSchema, projectSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const url = new URL(request.url);
  const { page, pageSize, from, to } = paginationSchema(url.searchParams);
  const status = url.searchParams.get("status")?.trim() || "";
  const search = url.searchParams.get("search")?.trim() || "";

  const db = getSupabaseAdmin();
  let query = db
    .from("projects")
    .select("*, job_role:job_roles(id, title)", { count: "exact" })
    .order("created_at", { ascending: false });

  if (status && status !== "ALL") query = query.eq("status", status);
  if (search) query = query.ilike("title", `%${search}%`);

  const { data, count, error } = await query.range(from, to);
  if (error) {
    return NextResponse.json({ message: "Could not load projects." }, { status: 500 });
  }

  const total = count || 0;
  return NextResponse.json({
    items: (data || []).map((p) => ({
      ...p,
      job_role: Array.isArray(p.job_role) ? p.job_role[0] : p.job_role,
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const body = await request.json().catch(() => null);
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid project data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = getSupabaseAdmin();

  const { data, error } = await db
    .from("projects")
    .insert({
      job_role_id: d.jobRoleId || null,
      title: d.title,
      description: d.description,
      domain: d.domain,
      required_skills: d.requiredSkills,
      languages: d.languages,
      pay_rate: d.payRate,
      duration: d.duration,
      deadline: d.deadline || null,
      status: d.status,
      created_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ message: "Could not create project." }, { status: 500 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: "PROJECT_CREATED",
    entityType: "project",
    entityId: data.id,
    details: { title: data.title, status: data.status },
  });

  return NextResponse.json({ ok: true, project: data });
}
