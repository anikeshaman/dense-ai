import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { RaterDashboardClient } from "@/components/rater/rater-dashboard-client";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Rater Dashboard — Dense AI",
  description: "Manage projects, tasks, earnings and profile on Dense AI.",
  path: "/rater/dashboard",
  noIndex: true,
});

export default async function RaterDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/rater/dashboard");
  if (user.role === "ADMIN") redirect("/admin");
  if (user.isSuspended || user.raterProfile?.status !== "APPROVED") {
    redirect("/verification-status");
  }

  const params = await searchParams;
  return (
    <RaterDashboardClient
      initialUser={user}
      initialSection={params.section || "overview"}
    />
  );
}
