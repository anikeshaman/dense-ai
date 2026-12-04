import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { notFound } from "next/navigation";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { serviceDetails } from "@/lib/config";
import { buildPageMetadata } from "@/lib/seo";
import { buildFaqSchema, buildServiceSchema } from "@/lib/schema";

export function generateStaticParams() {
  return serviceDetails.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const service = serviceDetails.find((item) => item.slug === slug);

  if (!service) {
    return buildPageMetadata({
      title: "Service Not Found — Dense AI",
      description: "Requested AI data service was not found on Dense AI.",
      path: `/services/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: service.metaTitle,
    description: service.metaDescription,
    path: `/services/${slug}`,
    eyebrow: service.title,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = serviceDetails.find((item) => item.slug === slug);

  if (!service) {
    notFound();
  }

  const related = serviceDetails
    .filter((s) => s.slug !== service.slug)
    .slice(0, 3);

  return (
    <Section>
      <JsonLd data={buildServiceSchema(service)} />
      <JsonLd data={buildFaqSchema(service.faqs)} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: service.title, href: `/services/${service.slug}` },
        ]}
      />

      <Link
        href="/services"
        className="inline-flex items-center gap-2 text-sm font-medium text-blue focus-ring"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        All AI data services
      </Link>

      <div className="mt-8 max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">
          {service.primaryKeyword}
        </p>

        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink dark:text-white sm:text-5xl">
          {service.title} Services for AI Teams
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-muted dark:text-white/60">
          {service.description}
        </p>
      </div>

      <div className="mt-10 max-w-3xl space-y-4 text-base leading-relaxed text-muted dark:text-white/70">
        {service.longOverview.map((para) => (
          <p key={para}>{para}</p>
        ))}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold text-ink dark:text-white">
          How Dense AI executes {service.title}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {service.details.map((detail) => (
            <div
              key={detail}
              className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
            >
              <Check className="text-blue" size={20} aria-hidden="true" />
              <p className="mt-4 text-sm leading-relaxed text-muted dark:text-white/60">
                {detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
          <h2 className="text-xl font-semibold text-ink dark:text-white">
            Common {service.title} use cases
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted dark:text-white/70">
            {service.useCases.map((uc) => (
              <li key={uc} className="flex items-start gap-2">
                <Check size={16} className="mt-0.5 shrink-0 text-blue" aria-hidden="true" />
                <span>{uc}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
          <h2 className="text-xl font-semibold text-ink dark:text-white">
            Frequently asked questions
          </h2>
          <div className="mt-4 space-y-4">
            {service.faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="text-sm font-semibold text-ink dark:text-white">
                  {faq.question}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted dark:text-white/60">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-lg font-semibold text-ink dark:text-white">
          Related Dense AI workflows
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/services/${item.slug}`}
              className="rounded-2xl border border-border bg-white p-5 transition hover:border-blue dark:border-white/10 dark:bg-ink"
            >
              <h3 className="text-sm font-semibold text-ink dark:text-white">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs text-muted dark:text-white/60">
                {item.shortDescription}
              </p>
            </Link>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-5 text-sm font-medium text-blue">
          <Link href="/how-it-works" className="hover:underline">
            How our pilot-to-scale process works
          </Link>
          <Link href="/quality" className="hover:underline">
            Multi-layer QA standards
          </Link>
          <Link href="/industries" className="hover:underline">
            Explore industries
          </Link>
        </div>
      </div>

      <div className="mt-12 rounded-3xl border border-border bg-ink px-7 py-10 dark:border-white/10 sm:px-10">
        <h2 className="text-2xl font-semibold text-white">
          Ready to scope a {service.title.toLowerCase()} workflow?
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70">
          Share your requirements and Dense AI can design a calibrated pilot,
          contributor qualification plan, and QA rubric around your target
          dataset.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-ink focus-ring"
          >
            Request a Quote <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            href="/join-as-freelancer"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white focus-ring"
          >
            Join as a Freelancer
          </Link>
        </div>
      </div>
    </Section>
  );
}
