import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { JsonLd } from "@/components/json-ld";
import { getCurrentUser } from "@/lib/auth";
import { buildPageMetadata } from "@/lib/seo";
import { buildFaqSchema } from "@/lib/schema";

export const metadata = buildPageMetadata({
  title: "Join as a Freelancer — Remote AI Rater Jobs | Dense AI",
  description:
    "Apply for remote AI rater jobs and work-from-home AI freelancing on Dense AI. Get verified for RLHF, LLM evaluation, coding, and data annotation projects.",
  path: "/join-as-freelancer",
  eyebrow: "Work From Home AI Jobs",
});

const freelancerBenefits = [
  {
    title: "Flexible Remote AI Work",
    desc: "Work from home across India, the US, and global time zones with clear project guidelines and weekly availability matching.",
  },
  {
    title: "Skill-Matched AI Projects",
    desc: "Approved raters receive open project recommendations aligned to coding, writing, medical, legal, translation, and annotation skills.",
  },
  {
    title: "Transparent Payout Tracking",
    desc: "Configure UPI, Bank Transfer, or PayPal inside your Rater Dashboard and monitor completed tasks, quality scores, and payouts.",
  },
];

const freelancerFaqs = [
  {
    question: "What types of AI rater jobs are available on Dense AI?",
    answer:
      "Verified freelancers work on AI data annotation, RLHF preference ranking, LLM response evaluation, Python/TypeScript code review, multilingual translation, and audio transcription.",
  },
  {
    question: "How long does freelancer verification take?",
    answer:
      "After verifying your email via 6-digit OTP and submitting your professional profile, the Dense AI operations team reviews qualifications and notifies you by email once approved.",
  },
  {
    question: "Is there any registration fee to join as a freelancer?",
    answer:
      "No. Applying to Dense AI as a freelance AI rater is completely free. Never share passwords or sensitive financial credentials outside your authenticated dashboard.",
  },
];

export default async function JoinAsFreelancerPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  if (user?.role === "ADMIN") {
    redirect("/admin");
  }

  if (user?.role === "RATER" && user.raterProfile) {
    if (user.raterProfile.status === "APPROVED") {
      redirect("/rater/dashboard");
    }
    if (
      user.raterProfile.status === "SUBMITTED" ||
      ((user.raterProfile.status === "REJECTED" ||
        user.raterProfile.status === "NEEDS_MORE_INFO") &&
        params.edit !== "1")
    ) {
      redirect("/verification-status");
    }
  }

  return (
    <>
      <JsonLd data={buildFaqSchema(freelancerFaqs)} />
      <Section>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Join as a Freelancer", href: "/join-as-freelancer" },
          ]}
        />

        <SectionHeader
          as="h1"
          label="Remote AI Freelancing"
          heading="Join Dense AI as a Freelancer & Remote AI Rater."
          description="Apply for remote AI rater jobs and work-from-home AI training projects. Complete email verification, share your skills, and unlock paid AI evaluation workflows."
          align="center"
        />

        <div className="mt-10">
          <OnboardingWizard initialUser={user} />
        </div>
      </Section>

      <Section className="border-t border-border bg-soft dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto max-w-4xl space-y-10">
          <div>
            <h2 className="text-2xl font-semibold text-ink dark:text-white sm:text-3xl">
              Why work with Dense AI on remote AI training jobs?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted dark:text-white/70">
              AI laboratories and engineering teams rely on human specialists
              to evaluate model reasoning, annotate multimodal datasets, and
              verify multilingual outputs. Dense AI connects verified raters
              with structured, well-documented AI data tasks—without hidden
              fees or unverified crowd spam.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {freelancerBenefits.map((b) => (
              <div
                key={b.title}
                className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
              >
                <CheckCircle2 size={18} className="text-blue" aria-hidden="true" />
                <h3 className="mt-3 text-base font-semibold text-ink dark:text-white">
                  {b.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                  {b.desc}
                </p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-2xl font-semibold text-ink dark:text-white">
              Freelancer Onboarding FAQs
            </h2>
            <div className="mt-4 space-y-4">
              {freelancerFaqs.map((item) => (
                <div
                  key={item.question}
                  className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink"
                >
                  <h3 className="text-sm font-semibold text-ink dark:text-white">
                    {item.question}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted dark:text-white/60">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-sm font-medium text-blue">
            <Link href="/careers" className="inline-flex items-center gap-1 hover:underline">
              Browse open AI rater roles <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/how-it-works" className="hover:underline">
              How Dense AI verification works
            </Link>
            <Link href="/blog/how-to-become-a-remote-ai-rater" className="hover:underline">
              Guide: How to become a remote AI rater
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
