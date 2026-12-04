import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Section } from "@/components/section";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Login — Dense AI",
  description: "Sign in to your Dense AI Rater or Admin account.",
  path: "/login",
  noIndex: true,
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  if (user) {
    if (user.role === "ADMIN") redirect("/admin");
    if (user.raterProfile?.status === "APPROVED") redirect("/rater/dashboard");
    redirect("/verification-status");
  }

  return (
    <Section>
      <LoginForm nextPath={params.next} />
    </Section>
  );
}
