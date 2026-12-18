import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { workforcePillars } from "@/lib/config";

import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Managed AI Workforce & Vetted Raters | Dense AI",
  description:
    "Scale vetted, trained, and managed human raters for AI data annotation, RLHF, and multilingual evaluation workflows. Discuss your workforce needs.",
  path: "/workforce",
  eyebrow: "Managed Workforce",
});

export default function WorkforcePage() {
  return (
    <Section>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Workforce", href: "/workforce" },
        ]}
      />
      <SectionHeader
        as="h1"
        label="Workforce"
        heading="A managed human layer for AI data work."
        description="Workforce requirements can be shaped around skills, languages, qualification criteria and project-specific instructions."
      />

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {workforcePillars.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-border bg-white p-7 dark:border-white/10 dark:bg-ink"
          >
            <h2 className="text-lg font-semibold text-ink dark:text-white">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-3xl border border-border bg-soft p-8 dark:border-white/10 dark:bg-white/[0.03]">
        <h2 className="text-2xl font-semibold text-ink dark:text-white">
          From qualification to delivery
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted dark:text-white/60">
          Instead of sending raw datasets into an unvetted crowd, Dense AI
          assembles project-specific contributor cohorts. Every team member goes
          through identity verification, skill screening, rubric walkthroughs,
          and sample calibration before accessing production tasks.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
            <h3 className="text-base font-semibold text-ink dark:text-white">
              Domain &amp; Skill Screening
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              Match contributors with verified backgrounds in software coding,
              medical review, legal reasoning, financial analysis, or structured
              multimodal labeling.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
            <h3 className="text-base font-semibold text-ink dark:text-white">
              Indic &amp; Multilingual Depth
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              Access native speakers and regional script reviewers across
              English, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati,
              Kannada, Malayalam, Punjabi, and global languages.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
            <h3 className="text-base font-semibold text-ink dark:text-white">
              Controlled Access &amp; Compliance
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              Task queues enforce role-based access, NDA compliance, and
              auditable reviewer logs so sensitive prompts and client files stay
              scoped strictly to approved raters.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-5 text-sm font-medium">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-blue focus-ring"
          >
            Collaborate on workforce requirements <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/join-as-freelancer" className="text-blue hover:underline">
            Join as a Freelancer
          </Link>
          <Link href="/quality" className="text-blue hover:underline">
            View QA &amp; Validation
          </Link>
          <Link href="/industries" className="text-blue hover:underline">
            Explore Supported Industries
          </Link>
        </div>
      </div>
    </Section>
  );
}
