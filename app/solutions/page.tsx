import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { solutionTypes } from "@/lib/config";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Training, Evaluation & Multimodal Data Solutions | Dense AI",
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

      <div className="mt-10 rounded-3xl bg-ink p-6 dark:bg-white/[0.04] sm:p-8">
        <h2 className="text-2xl font-semibold text-white">
          Need a different workflow?
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70">
          Dense AI can shape a project-specific workflow instead of forcing the
          task into a fixed template.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-ink focus-ring"
          >
            Tell us about it <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/industries" className="text-sm font-medium text-cyan hover:underline">
            Explore industries
          </Link>
          <Link href="/services" className="text-sm font-medium text-cyan hover:underline">
            Explore services
          </Link>
        </div>
      </div>
    </Section>
  );
}
