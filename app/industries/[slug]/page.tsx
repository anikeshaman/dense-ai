import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { industryDetails, isIndustryIndexable } from "@/lib/industries";
import { serviceDetails } from "@/lib/config";
import { buildPageMetadata } from "@/lib/seo";
import { buildFaqSchema, buildIndustrySchema } from "@/lib/schema";

export function generateStaticParams() {
  return industryDetails.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = industryDetails.find((i) => i.slug === slug);
  if (!industry) {
    return buildPageMetadata({
      title: "Industry Not Found — Dense AI",
      description: "The requested industry page was not found.",
      path: `/industries/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: industry.metaTitle,
    description: industry.metaDescription,
    path: `/industries/${industry.slug}`,
    eyebrow: industry.primaryKeyword,
    noIndex: !isIndustryIndexable(industry),
  });
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = industryDetails.find((i) => i.slug === slug);
  if (!industry) notFound();

  const relatedServices = serviceDetails.filter((s) =>
    industry.relatedServiceSlugs.includes(s.slug)
  );
  const otherIndustries = industryDetails.filter((i) => i.slug !== industry.slug);

  return (
    <Section>
      <JsonLd data={buildIndustrySchema(industry)} />
      <JsonLd data={buildFaqSchema(industry.faqs)} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Industries", href: "/industries" },
          { label: industry.name, href: `/industries/${industry.slug}` },
        ]}
      />

      <Link
        href="/industries"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue focus-ring"
      >
        <ArrowLeft size={16} aria-hidden="true" /> All AI Industries
      </Link>

      <div className="mt-6 max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">
          {industry.primaryKeyword}
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink dark:text-white sm:text-4xl lg:text-5xl">
          {industry.name}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted dark:text-white/70">
          {industry.answerFirst}
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
          <h2 className="text-lg font-semibold text-ink dark:text-white">
            Core Deliverables &amp; Labeling Tasks
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted dark:text-white/70">
            {industry.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check size={16} className="mt-0.5 shrink-0 text-blue" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
          <h2 className="text-lg font-semibold text-ink dark:text-white">
            Rater Screening &amp; Quality Protocol
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted dark:text-white/70">
            {industry.raterProfile}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted dark:text-white/70">
            {industry.qaProtocol.map((step) => (
              <li key={step} className="flex items-start gap-2.5">
                <Check size={16} className="mt-0.5 shrink-0 text-cyan" aria-hidden="true" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {relatedServices.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-semibold text-ink dark:text-white">
            Recommended Services for {industry.name}
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {relatedServices.map((srv) => (
              <Link
                key={srv.slug}
                href={`/services/${srv.slug}`}
                className="rounded-2xl border border-border bg-white p-5 transition hover:border-blue/40 dark:border-white/10 dark:bg-ink"
              >
                <h3 className="text-sm font-semibold text-ink dark:text-white">
                  {srv.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted dark:text-white/60">
                  {srv.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-12">
        <h2 className="text-xl font-semibold text-ink dark:text-white">
          Frequently Asked Questions
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {industry.faqs.map((faq) => (
            <div
              key={faq.question}
              className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink"
            >
              <h3 className="text-sm font-semibold text-ink dark:text-white">
                {faq.question}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/65">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 rounded-3xl border border-border bg-ink p-8 text-white dark:border-white/10">
        <h2 className="text-2xl font-semibold">
          Scope a {industry.name} pilot or contribute as a specialist
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
          Partner with Dense AI for calibrated domain annotation and evaluation, or apply
          as a verified specialist rater on remote projects.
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

      <div className="mt-10 border-t border-border pt-6 dark:border-white/10">
        <p className="text-xs font-medium uppercase tracking-wider text-muted dark:text-white/50">
          Explore Other Industry Verticals
        </p>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-blue">
          {otherIndustries.map((item) => (
            <Link key={item.slug} href={`/industries/${item.slug}`} className="hover:underline">
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </Section>
  );
}
