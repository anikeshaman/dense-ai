import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Pricing & Engagement Models — AI Data Workflows | Dense AI",
  description:
    "Flexible engagement models for AI data annotation, RLHF, and LLM evaluation—from pilot sprints to dedicated managed rater pods. Request a quote.",
  path: "/pricing",
  eyebrow: "Pricing",
});

const models = [
  {
    name: "Calibration Pilot",
    tag: "Start small",
    summary:
      "Validate task instructions, contributor qualification, and QA thresholds on an initial dataset before scaling.",
    points: [
      "Guideline & rubric refinement",
      "500 to 5,000 sample items",
      "Agreement & quality audit report",
    ],
  },
  {
    name: "Per-Item / Volume Delivery",
    tag: "Predictable unit cost",
    summary:
      "Unit-priced annotation, transcription, or LLM evaluation for clearly defined schemas and repeatable quality criteria.",
    points: [
      "Multi-stage human QA included",
      "JSON, JSONL, CSV, or COCO delivery",
      "Transparent turnaround milestones",
    ],
  },
  {
    name: "Dedicated Managed Pod",
    tag: "Ongoing R&D",
    summary:
      "Trained, domain-vetted specialists (coding, medical, legal, multilingual) allocated to your evolving RLHF and evaluation queues.",
    points: [
      "Dedicated project lead & QA reviewers",
      "Weekly rubric & edge-case iteration",
      "Role-based access & activity monitoring",
    ],
  },
];

export default function PricingPage() {
  return (
    <Section>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Pricing", href: "/pricing" },
        ]}
      />

      <SectionHeader
        as="h1"
        label="Pricing & Models"
        heading="Project-scoped pricing built around data complexity."
        description="Because annotating a 10-turn Python RLHF trace differs fundamentally from classifying short support tickets, Dense AI scopes pricing after reviewing your task rubric, volume, and QA requirements."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {models.map((m) => (
          <div
            key={m.name}
            className="flex flex-col justify-between rounded-2xl border border-border bg-white p-7 dark:border-white/10 dark:bg-ink"
          >
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-blue">
                {m.tag}
              </span>
              <h2 className="mt-2 text-xl font-semibold text-ink dark:text-white">
                {m.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                {m.summary}
              </p>
              <ul className="mt-5 space-y-2 text-sm text-muted dark:text-white/70">
                {m.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check size={16} className="mt-0.5 shrink-0 text-blue" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-blue hover:underline"
            >
              Request custom quote <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-border bg-soft p-6 text-sm text-muted dark:border-white/10 dark:bg-white/[0.03] dark:text-white/70">
        <p className="font-semibold text-ink dark:text-white">
          Looking for freelancer pay rates?
        </p>
        <p className="mt-1">
          Open project hourly/per-task rates are shown transparently inside{" "}
          <Link href="/careers" className="text-blue underline">
            open AI rater roles
          </Link>{" "}
          and inside the Rater Dashboard once your profile is verified on{" "}
          <Link href="/join-as-freelancer" className="text-blue underline">
            Join as a Freelancer
          </Link>
          .
        </p>
      </div>
    </Section>
  );
}
