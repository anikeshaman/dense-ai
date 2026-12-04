import { NextResponse } from "next/server";
import { requireApiApprovedRater } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { paginationSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiApprovedRater();
  if (auth.error || !auth.user) return auth.error!;

  const url = new URL(request.url);
  const { page, pageSize } = paginationSchema(url.searchParams);
  const domain = url.searchParams.get("domain")?.trim() || "";
  const language = url.searchParams.get("language")?.trim() || "";
  const duration = url.searchParams.get("duration")?.trim() || "";
  const minPay = Number(url.searchParams.get("minPay") || 0) || 0;
  const search = url.searchParams.get("search")?.trim().toLowerCase() || "";
  const matchedOnly = url.searchParams.get("matchedOnly") === "true";

  const db = getSupabaseAdmin();
  let query = db
    .from("projects")
    .select("*")
    .eq("status", "ACTIVE")
    .order("created_at", { ascending: false });

  if (domain) query = query.ilike("domain", `%${domain}%`);
  if (duration) query = query.ilike("duration", `%${duration}%`);
  if (minPay > 0) query = query.gte("pay_rate", minPay);
  if (language) query = query.contains("languages", [language]);

  const { data: projects, error } = await query;
  if (error) {
    return NextResponse.json(
      { message: "Could not load available projects." },
      { status: 500 }
    );
  }

  const { data: myApps } = await db
    .from("project_applications")
    .select("project_id, status")
    .eq("rater_id", auth.user.id);

  const appByProject = new Map(
    (myApps || []).map((a) => [a.project_id, a.status])
  );

  const raterSkills = new Set(
    (auth.user.raterProfile?.skills || []).map((s) => s.toLowerCase())
  );

  let enriched = (projects || []).map((p) => {
    const reqSkills: string[] = p.required_skills || [];
    const matchedSkills = reqSkills.filter((s) =>
      raterSkills.has(s.toLowerCase())
    );
    const matchScore =
      reqSkills.length === 0
        ? 100
        : Math.round((matchedSkills.length / reqSkills.length) * 100);

    return {
      ...p,
      matchedSkills,
      matchScore,
      applicationStatus: appByProject.get(p.id) || null,
    };
  });

  if (search) {
    enriched = enriched.filter(
      (p) =>
        p.title.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.domain.toLowerCase().includes(search)
    );
  }

  if (matchedOnly) {
    enriched = enriched.filter((p) => p.matchScore > 0);
  }

  enriched.sort((a, b) => b.matchScore - a.matchScore);

  const total = enriched.length;
  const items = enriched.slice((page - 1) * pageSize, page * pageSize);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
