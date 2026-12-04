import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminPanelClient } from "@/components/admin/admin-panel-client";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Panel — Dense AI",
  description: "Manage raters, applications, job roles, projects, tasks and payouts.",
  path: "/admin",
  noIndex: true,
});

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; review?: string; projectId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/rater/dashboard");

  const params = await searchParams;
  return (
    <AdminPanelClient
      user={user}
      initialSection={params.section || "dashboard"}
      initialReviewId={params.review}
      initialProjectId={params.projectId}
    />
  );
}
