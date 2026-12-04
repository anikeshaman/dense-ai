import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { getPublicJobRoleById } from "@/lib/jobs";
import { buildPageMetadata } from "@/lib/seo";
import { buildJobPostingSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const role = await getPublicJobRoleById(id);

  if (!role) {
    return buildPageMetadata({
      title: "Role Not Found — Dense AI",
      description: "This AI rater job opening could not be found.",
      path: `/careers/${id}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `${role.title} — Remote AI Job | Dense AI`,
    description: `${role.description.slice(0, 120)} Apply online as a verified Dense AI freelancer.`,
    path: `/careers/${role.id}`,
    eyebrow: `${role.domain} · Remote`,
  });
}

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const role = await getPublicJobRoleById(id);
  if (!role) notFound();

  return (
    <Section>
      <JsonLd data={buildJobPostingSchema(role)} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Careers", href: "/careers" },
          { label: role.title, href: `/careers/${role.id}` },
        ]}
      />

      <Link
        href="/careers"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue focus-ring"
      >
        <ArrowLeft size={16} aria-hidden="true" /> All open roles
      </Link>

      <div className="mt-6 max-w-3xl">
        <span className="rounded-full bg-blue/10 px-3 py-1 text-xs font-medium text-blue dark:text-cyan">
          {role.domain} · Remote (Work From Home)
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink dark:text-white sm:text-5xl">
          {role.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted dark:text-white/70">
          {role.description}
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <InfoBox label="Compensation" value={`$${role.pay_rate}/hr`} />
        <InfoBox label="Location" value="Remote (India / US / Global)" />
        <InfoBox label="Duration" value={role.duration || "Flexible"} />
        <InfoBox label="Openings" value={`${role.raters_needed} raters`} />
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
          <h2 className="text-lg font-semibold text-ink dark:text-white">
            Required Skills
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-muted dark:text-white/70">
            {(role.required_skills || []).map((s) => (
              <li key={s} className="flex items-center gap-2">
                <Check size={15} className="text-blue" aria-hidden="true" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
          <h2 className="text-lg font-semibold text-ink dark:text-white">
            Supported Languages
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-muted dark:text-white/70">
            {(role.languages || ["English"]).map((l) => (
              <li key={l} className="flex items-center gap-2">
                <Check size={15} className="text-cyan" aria-hidden="true" />
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 rounded-3xl border border-border bg-ink p-8 text-white dark:border-white/10">
        <h2 className="text-2xl font-semibold">Apply for {role.title}</h2>
        <p className="mt-2 max-w-2xl text-sm text-white/70">
          Complete your freelancer profile, verify your email with OTP, and once
          approved you can apply directly inside your Rater Dashboard.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/join-as-freelancer"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white"
          >
            Join as a Freelancer <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white"
          >
            See Verification Process
          </Link>
        </div>
      </div>
    </Section>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-4 dark:border-white/10 dark:bg-ink">
      <p className="text-xs uppercase tracking-wider text-muted dark:text-white/50">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-ink dark:text-white">
        {value}
      </p>
    </div>
  );
}
