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

export default function ContributorsPage() {
  return (
    <Section innerClassName="py-24 lg:py-32">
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
        official WhatsApp community for updates.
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
        Complete email OTP verification and profile review to unlock project
        opportunities on your Rater Dashboard.
      </p>
    </Section>
  );
}
