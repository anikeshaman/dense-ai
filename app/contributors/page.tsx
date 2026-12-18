import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { site } from "@/lib/config";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Contributor Community & WhatsApp Network | Dense AI",
  description:
    "Connect with Dense AI's global contributor community for data collection, labeling, and evaluation updates, or complete freelancer verification.",
  path: "/contributors",
  eyebrow: "Contributor Network",
});

const tracks = [
  {
    title: "AI Data Annotation & Labeling",
    description:
      "Text classification, named entity tagging, structured extraction, OCR verification, and multimodal bounding-box or audio transcription tasks.",
  },
  {
    title: "RLHF & LLM Response Evaluation",
    description:
      "Side-by-side response ranking, rubric scoring, factuality verification, hallucination detection, and safety alignment reviews.",
  },
  {
    title: "Coding, STEM & Domain Review",
    description:
      "Code generation evaluation, debugging reviews, medical/legal rubric validation, and technical prompt writing by qualified specialists.",
  },
  {
    title: "Indic & Multilingual Workflows",
    description:
      "Native translation, localization QA, regional transliteration, and speech review across Hindi, Indian regional languages, and global locales.",
  },
];

const onboardingSteps = [
  {
    step: "01",
    title: "Email OTP Verification",
    body: "Create your contributor account on Dense AI and confirm your email address using a 6-digit verification code.",
  },
  {
    step: "02",
    title: "Skills & Profile Review",
    body: "Share your languages, domain experience, weekly availability, and LinkedIn profile so our team can verify your expertise.",
  },
  {
    step: "03",
    title: "Skill-Matched Projects",
    body: "Approved freelancers unlock the Rater Dashboard to apply for matching open projects, submit tasks, and track payouts transparently.",
  },
];

export default function ContributorsPage() {
  return (
    <Section innerClassName="py-20 lg:py-28">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Contributors", href: "/contributors" },
        ]}
      />
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">
        Freelancer &amp; Contributor Network
      </p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-ink dark:text-white sm:text-5xl">
        Join the Dense AI contributor network.
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted dark:text-white/60">
        Apply as a verified freelancer across data collection, annotation, LLM
        evaluation, coding, language and feedback projects — and join our
        official WhatsApp community for project announcements and onboarding
        updates.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Link
          href="/join-as-freelancer"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3.5 text-sm font-medium text-white transition-transform hover:scale-[1.02] focus-ring"
        >
          Join as a Freelancer <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <a
          href={site.contributorWhatsApp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-6 py-3.5 text-sm font-medium text-emerald-700 transition-colors hover:border-emerald-500 hover:bg-emerald-500/20 focus-ring dark:text-emerald-300"
        >
          Join WhatsApp <ArrowRight size={16} aria-hidden="true" />
        </a>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-ink focus-ring dark:border-white/10 dark:bg-ink dark:text-white"
        >
          Already registered? Login
        </Link>
      </div>

      <p className="mt-4 max-w-xl text-xs text-muted dark:text-white/50">
        Dense AI never charges any registration or onboarding fee. Complete email
        OTP verification and profile review to unlock eligible projects on your
        Rater Dashboard.
      </p>

      <div className="mt-14">
        <h2 className="text-2xl font-semibold text-ink dark:text-white">
          Contributor Tracks &amp; Project Areas
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {tracks.map((track) => (
            <div
              key={track.title}
              className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
            >
              <h3 className="text-base font-semibold text-ink dark:text-white">
                {track.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                {track.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-14 rounded-3xl border border-border bg-soft p-6 dark:border-white/10 dark:bg-white/[0.03] sm:p-8">
        <h2 className="text-2xl font-semibold text-ink dark:text-white">
          How Verification &amp; Payouts Work
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {onboardingSteps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink"
            >
              <span className="text-xs font-semibold text-blue">{item.step}</span>
              <h3 className="mt-2 text-base font-semibold text-ink dark:text-white">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted dark:text-white/60">
                {item.body}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-5 text-sm font-medium">
          <Link href="/careers" className="text-blue hover:underline">
            Explore Careers &amp; Open Roles
          </Link>
          <Link href="/how-it-works" className="text-blue hover:underline">
            See How Dense AI Works
          </Link>
          <Link href="/blog/how-to-become-a-remote-ai-rater" className="text-blue hover:underline">
            Read: How to Become a Remote AI Rater
          </Link>
        </div>
      </div>
    </Section>
  );
}
