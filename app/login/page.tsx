import type { Metadata } from "next";
import { Section } from "@/components/section";
import { LoginForm, type SignedInUserSummary } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Login — Dense AI",
  description: "Sign in to your Dense AI Rater or Admin account.",
  path: "/login",
  noIndex: true,
});

function resolveSignedInSummary(
  user: Awaited<ReturnType<typeof getCurrentUser>>
): SignedInUserSummary | null {
  if (!user) return null;
  if (user.role === "ADMIN") {
    return {
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      dashboardHref: "/admin",
      dashboardLabel: "Admin Panel",
    };
  }
  if (user.raterProfile?.status === "APPROVED") {
    return {
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      dashboardHref: "/rater/dashboard",
      dashboardLabel: "Rater Dashboard",
    };
  }
  return {
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    dashboardHref: "/verification-status",
    dashboardLabel: "Verification Status",
  };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const signedInUser = resolveSignedInSummary(user);

  return (
    <Section>
      <LoginForm nextPath={params.next} signedInUser={signedInUser} />
    </Section>
  );
}
