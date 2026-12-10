import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { industryDetails } from "@/lib/industries";
import { buildItemListSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Industries — AI Data Annotation by Domain | Dense AI",
  description:
    "Domain-vetted AI data annotation, RLHF, and LLM evaluation for Healthcare, Legal, Coding, E-commerce, Finance, and Computer Vision teams.",
  path: "/industries",
  eyebrow: "Industries",
});

export default function IndustriesPage() {
  return (
    <Section>
      <JsonLd
        data={buildItemListSchema(
          "Dense AI Industry Verticals",
          industryDetails.map((i) => ({
            name: i.name,
            path: `/industries/${i.slug}`,
            description: i.summary,
          }))
        )}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Industries", href: "/industries" },
        ]}
      />

      <SectionHeader
        as="h1"
        label="Industries"
        heading="Domain-specific AI data annotation across high-stakes verticals."
        description="Every industry brings distinct edge cases, terminology, and compliance needs. Dense AI qualifies contributors around your domain rather than forcing generic crowd labels."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {industryDetails.map((ind) => (
          <Link
            key={ind.slug}
            href={`/industries/${ind.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-white p-6 transition hover:border-blue/40 dark:border-white/10 dark:bg-ink"
          >
            <div>
              <h2 className="text-lg font-semibold text-ink group-hover:text-blue dark:text-white">
                {ind.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                {ind.summary}
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-muted dark:text-white/70">
                {ind.deliverables.slice(0, 3).map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-blue" aria-hidden="true" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-blue">
              Explore {ind.name} workflows <ArrowRight size={14} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-12 rounded-3xl border border-border bg-ink p-8 text-white dark:border-white/10">
        <h2 className="text-2xl font-semibold">
          Need domain specialists for your AI dataset?
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
          Explore our{" "}
          <Link href="/services/data-annotation" className="text-cyan underline">
            AI data annotation
          </Link>
          ,{" "}
          <Link href="/services/rlhf" className="text-cyan underline">
            RLHF preference workflows
          </Link>
          , and{" "}
          <Link href="/quality" className="text-cyan underline">
            multi-stage QA controls
          </Link>
          —or apply to contribute as a verified specialist.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-ink"
          >
            Collaborate with Dense AI <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            href="/join-as-freelancer"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white"
          >
            Join as a Freelancer
          </Link>
        </div>
      </div>
    </Section>
  );
}
