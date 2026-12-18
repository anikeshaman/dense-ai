import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { solutionTypes } from "@/lib/config";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Training, Evaluation & Data Solutions | Dense AI",
  description:
    "Custom human data solutions for model training, RLHF evaluation, multimodal datasets, and multilingual language workflows. Partner with Dense AI.",
  path: "/solutions",
  eyebrow: "AI Data Solutions",
});

export default function SolutionsPage() {
  return (
    <Section>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Solutions", href: "/solutions" },
        ]}
      />
      <SectionHeader
        as="h1"
        label="Solutions"
        heading="Workflows around the data your AI system needs."
        description="Choose a workflow pattern and adapt it to your project's task, contributors, languages and quality requirements."
      />

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {solutionTypes.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-border bg-white p-7 dark:border-white/10 dark:bg-ink"
          >
            <h2 className="text-xl font-semibold text-ink dark:text-white">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-soft p-6 dark:border-white/10 dark:bg-white/[0.03]">
          <h2 className="text-lg font-semibold text-ink dark:text-white">
            Built for Foundation Models &amp; Applied AI Teams
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
            Whether you are fine-tuning a multilingual assistant, evaluating
            coding copilots, or building domain-specific vision and speech
            pipelines, Dense AI structures human workflows directly around your
            evaluation rubric, target latency, and output schema.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-soft p-6 dark:border-white/10 dark:bg-white/[0.03]">
          <h2 className="text-lg font-semibold text-ink dark:text-white">
            Pilot-First Scaling Without Vendor Lock-In
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
            Start with a small scoped pilot to verify annotator accuracy,
            guidelines alignment, and throughput across English or Indian
            regional languages before committing to larger production batches.
          </p>
        </div>
      </div>

      <div className="mt-10 rounded-3xl bg-ink p-6 dark:bg-white/[0.04] sm:p-8">
        <h2 className="text-2xl font-semibold text-white">
          Need a custom human data workflow?
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70">
          Dense AI designs project-specific collection, annotation, RLHF, and
          evaluation workflows instead of forcing your team into a rigid
          off-the-shelf template.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-ink focus-ring"
          >
            Collaborate With Us <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/industries" className="text-sm font-medium text-cyan hover:underline">
            Explore industries
          </Link>
          <Link href="/services" className="text-sm font-medium text-cyan hover:underline">
            Explore services
          </Link>
          <Link href="/how-it-works" className="text-sm font-medium text-cyan hover:underline">
            See how it works
          </Link>
        </div>
      </div>
    </Section>
  );
}
