import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { paginationSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const url = new URL(request.url);
  const { page, pageSize } = paginationSchema(url.searchParams);
  const status = url.searchParams.get("status")?.trim() || "";
  const search = url.searchParams.get("search")?.trim().toLowerCase() || "";
  const sort = url.searchParams.get("sort")?.trim() || "submitted_desc";

  const db = getSupabaseAdmin();
  let query = db
    .from("rater_profiles")
    .select(
      "*, user:users!rater_profiles_user_id_fkey(id, email, full_name, is_suspended, created_at)"
    );

  if (status && status !== "ALL") {
    query = query.eq("status", status);
  } else {
    query = query.in("status", [
      "SUBMITTED",
      "NEEDS_MORE_INFO",
      "APPROVED",
      "REJECTED",
    ]);
  }

  if (sort === "oldest") {
    query = query.order("submitted_at", { ascending: true, nullsFirst: false });
  } else if (sort === "experience_desc") {
    query = query.order("experience_years", { ascending: false });
  } else {
    query = query.order("submitted_at", { ascending: false, nullsFirst: false });
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { message: "Could not load rater applications." },
      { status: 500 }
    );
  }

  let rows = (data || []).map((row) => ({
    ...row,
    user: Array.isArray(row.user) ? row.user[0] : row.user,
  }));

  if (search) {
    rows = rows.filter((r) => {
      const name = r.user?.full_name?.toLowerCase() || "";
      const email = r.user?.email?.toLowerCase() || "";
      const skills = (r.skills || []).join(" ").toLowerCase();
      return name.includes(search) || email.includes(search) || skills.includes(search);
    });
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
