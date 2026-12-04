import { getSupabaseAdmin } from "@/lib/supabase-admin";

export type PublicJobRole = {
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
  created_at: string;
  updated_at: string;
};

export async function getOpenJobRoles(): Promise<PublicJobRole[]> {
  try {
    const db = getSupabaseAdmin();
    const { data, error } = await db
      .from("job_roles")
      .select("*")
      .eq("status", "OPEN")
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && data) {
      return data as PublicJobRole[];
    }
  } catch {
    // Return empty list when DB is not configured or no open roles exist
  }
  return [];
}

export async function getPublicJobRoleById(
  id: string
): Promise<PublicJobRole | null> {
  try {
    const db = getSupabaseAdmin();
    const { data } = await db
      .from("job_roles")
      .select("*")
      .eq("id", id)
      .eq("status", "OPEN")
      .maybeSingle();
    return (data as PublicJobRole | null) || null;
  } catch {
    return null;
  }
}
