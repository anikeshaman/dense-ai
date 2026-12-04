import { getSupabaseAdmin } from "@/lib/supabase-admin";

export async function createNotification({
  userId,
  type = "INFO",
  title,
  message,
  link,
}: {
  userId: string;
  type?: string;
  title: string;
  message: string;
  link?: string;
}) {
  try {
    const db = getSupabaseAdmin();
    await db.from("notifications").insert({
      user_id: userId,
      type,
      title,
      message,
      link: link || null,
    });
  } catch (err) {
    console.error("Notification insert error:", err);
  }
}

export async function notifyAllAdmins({
  type = "INFO",
  title,
  message,
  link,
}: {
  type?: string;
  title: string;
  message: string;
  link?: string;
}) {
  try {
    const db = getSupabaseAdmin();
    const { data: admins } = await db
      .from("users")
      .select("id")
      .eq("role", "ADMIN")
      .eq("is_suspended", false);

    if (!admins || admins.length === 0) return;

    await db.from("notifications").insert(
      admins.map((admin) => ({
        user_id: admin.id,
        type,
        title,
        message,
        link: link || null,
      }))
    );
  } catch (err) {
    console.error("Admin notification error:", err);
  }
}
