import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { serviceDetails } from "@/lib/config";
import { buildItemListSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "AI Data Annotation, RLHF & Evaluation Services | Dense AI",
  description:
    "Explore Dense AI human data services: data collection, annotation, multimodal labeling, multilingual workflows, RLHF, and LLM evaluation. Request a quote.",
  path: "/services",
  eyebrow: "AI Data Services",
});

export default function ServicesPage() {
  return (
    <Section>
      <JsonLd
        data={buildItemListSchema(
          "Dense AI Data Services",
          serviceDetails.map((s) => ({
            name: s.title,
            path: `/services/${s.slug}`,
            description: s.description,
          }))
        )}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
        ]}
      />

      <SectionHeader
        as="h1"
        label="AI Data Services"
        heading="AI data annotation, RLHF, and evaluation built around your workflow."
        description="Dense AI designs managed human data annotation, RLHF preference ranking, LLM evaluation, translation, and content moderation workflows for machine learning teams."
      />

      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {serviceDetails.map((service) => (
          <Link
            key={service.slug}
            href={`/services/${service.slug}`}
            className="group rounded-2xl border border-border bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg focus-ring dark:border-white/10 dark:bg-ink"
          >
            <span className="text-xs font-medium text-blue">{service.number}</span>
            <h2 className="mt-3 text-xl font-semibold text-ink dark:text-white">
              {service.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
              {service.description}
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-blue">
              Explore {service.title}{" "}
              <ArrowRight
                size={15}
                aria-hidden="true"
                className="transition group-hover:translate-x-1"
              />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-14 grid gap-6 rounded-3xl border border-border bg-soft p-8 dark:border-white/10 dark:bg-white/[0.03] md:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold text-ink dark:text-white">
            Explore how Dense AI delivers quality at scale
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
            Every workflow starts with a calibration pilot, domain-vetted
            raters, and multi-stage human QA before scaling into ongoing
            production.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-blue">
            <Link href="/how-it-works" className="hover:underline">
              How It Works
            </Link>
            <Link href="/quality" className="hover:underline">
              Quality &amp; Validation
            </Link>
            <Link href="/industries" className="hover:underline">
              Industries We Serve
            </Link>
            <Link href="/pricing" className="hover:underline">
              Pricing Models
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 md:justify-end">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white dark:bg-white dark:text-ink"
          >
            Request a Quote <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            href="/join-as-freelancer"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white"
          >
            Join as a Freelancer <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Section>
  );
}
