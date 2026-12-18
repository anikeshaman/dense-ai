import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { qualityCards, qualitySteps } from "@/lib/config";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Data Quality Assurance & Validation | Dense AI",
  description:
    "Multi-layer human review, qualification checks, and project-specific QA built into every AI training and evaluation workflow. Request a pilot.",
  path: "/quality",
  eyebrow: "Quality & Validation",
});

export default function QualityPage() {
  return (
    <Section>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Quality", href: "/quality" },
        ]}
      />
      <SectionHeader
        as="h1"
        label="Quality"
        heading="Quality is built into the workflow."
        description="Quality controls can be designed around the task, acceptance criteria and delivery requirements of each project."
      />

      <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {qualitySteps.map((step) => (
          <div
            key={step.number}
            className="rounded-xl border border-border bg-white p-5 text-center dark:border-white/10 dark:bg-ink"
          >
            <span className="text-xs font-medium text-blue">{step.number}</span>
            <p className="mt-2 text-sm font-medium text-ink dark:text-white">
              {step.title}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {qualityCards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
          >
            <h2 className="font-semibold text-ink dark:text-white">
              {card.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              {card.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-3xl border border-border bg-soft p-6 dark:border-white/10 dark:bg-white/[0.03] sm:p-8">
        <h2 className="text-2xl font-semibold text-ink dark:text-white">
          How Dense AI Prevents Label Drift &amp; Grading Inconsistency
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted dark:text-white/60">
          High-performing models depend on consistent ground truth. Our quality
          assurance pipeline combines upfront rubric calibration, gold-standard
          benchmark checks, and multi-stage human adjudication before final
          export.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
            <h3 className="text-base font-semibold text-ink dark:text-white">
              Calibration &amp; Edge-Case Logs
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              Ambiguous examples uncovered during pilot runs are documented with
              written ruling examples so annotators and reviewers score the same
              way.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
            <h3 className="text-base font-semibold text-ink dark:text-white">
              Multi-Pass Review &amp; Consensus
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              Critical datasets can use multi-rater agreement scoring, senior
              reviewer sampling, and tie-breaker adjudication for subjective RLHF
              and safety judgments.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
            <h3 className="text-base font-semibold text-ink dark:text-white">
              Schema &amp; Delivery Validation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              Every delivery batch undergoes automated format, completeness, and
              taxonomy checks (JSONL, CSV, Parquet, or custom API schemas)
              prior to handoff.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-5 text-sm font-medium">
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 text-blue focus-ring"
        >
          Collaborate on quality requirements <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link href="/services/quality-validation" className="text-blue hover:underline">
          Quality &amp; Validation Services
        </Link>
        <Link href="/how-it-works" className="text-blue hover:underline">
          How our pilot workflow works
        </Link>
        <Link href="/workforce" className="text-blue hover:underline">
          Explore Managed Workforce
        </Link>
      </div>
    </Section>
  );
}
