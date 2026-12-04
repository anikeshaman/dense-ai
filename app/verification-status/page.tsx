import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Section } from "@/components/section";
import { VerificationStatusClient } from "@/components/onboarding/verification-status-client";
import { getCurrentUser } from "@/lib/auth";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Verification Status — Dense AI",
  description: "Check the verification status of your Dense AI freelancer application.",
  path: "/verification-status",
  noIndex: true,
});

export default async function VerificationStatusPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin");

  return (
    <Section>
      <VerificationStatusClient user={user} />
    </Section>
  );
}
