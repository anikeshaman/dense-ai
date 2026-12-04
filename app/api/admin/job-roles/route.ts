import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { jobRoleSchema, paginationSchema } from "@/lib/validation";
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
    .from("job_roles")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (status && status !== "ALL") query = query.eq("status", status);
  if (search) query = query.ilike("title", `%${search}%`);

  const { data, count, error } = await query.range(from, to);
  if (error) {
    return NextResponse.json({ message: "Could not load job roles." }, { status: 500 });
  }

  const total = count || 0;
  return NextResponse.json({
    items: data || [],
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
  const parsed = jobRoleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid job role data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = getSupabaseAdmin();

  const { data, error } = await db
    .from("job_roles")
    .insert({
      title: d.title,
      description: d.description,
      required_skills: d.requiredSkills,
      languages: d.languages,
      domain: d.domain,
      raters_needed: d.ratersNeeded,
      pay_rate: d.payRate,
      duration: d.duration,
      deadline: d.deadline || null,
      status: d.status,
      created_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ message: "Could not create job role." }, { status: 500 });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: "JOB_ROLE_CREATED",
    entityType: "job_role",
    entityId: data.id,
    details: { title: data.title, status: data.status },
  });

  return NextResponse.json({ ok: true, jobRole: data });
}
