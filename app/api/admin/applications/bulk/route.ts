import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { bulkApproveSchema } from "@/lib/validation";
import { bulkApproveSubmittedApplications } from "@/lib/rater-review";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error || !auth.user) return auth.error!;

  const body = await request.json().catch(() => null);
  const parsed = bulkApproveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid bulk approval payload." },
      { status: 400 }
    );
  }

  const { mode, applicationIds, batchSize } = parsed.data;
  if (mode === "SELECTED" && (!applicationIds || applicationIds.length === 0)) {
    return NextResponse.json(
      { message: "Select at least one pending application." },
      { status: 400 }
    );
  }

  try {
    const db = getSupabaseAdmin();
    const result = await bulkApproveSubmittedApplications({
      db,
      actorId: auth.user.id,
      applicationIds: mode === "SELECTED" ? applicationIds : undefined,
      batchSize,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        message:
          err instanceof Error ? err.message : "Bulk approval failed.",
      },
      { status: 500 }
    );
  }
}
