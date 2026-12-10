import Link from "next/link";
import { ArrowRight, Briefcase, MessageCircle } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getOpenJobRoles } from "@/lib/jobs";
import { site } from "@/lib/config";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Careers & Remote AI Freelancer Network | Dense AI",
  description:
    "Explore career updates at Dense AI Technology Private Limited. No direct roles open right now—register and join as a freelancer for upcoming AI projects.",
  path: "/careers",
  eyebrow: "Careers & Roles",
});

export default async function CareersPage() {
  const roles = await getOpenJobRoles();

  return (
    <Section>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Careers", href: "/careers" },
        ]}
      />

      <SectionHeader
        as="h1"
        label="Careers"
        heading="Careers & Freelancer Opportunities at Dense AI."
        description="Active core-team openings appear on this page whenever we are hiring. Looking for remote AI data annotation, RLHF, or evaluation work? Register and join as a freelancer to get verified for upcoming projects."
      />

      {roles.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-border bg-white p-8 dark:border-white/10 dark:bg-ink sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue/10 text-blue dark:bg-cyan/10 dark:text-cyan">
            <Briefcase size={22} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-2xl font-semibold text-ink dark:text-white">
            No open job positions right now — register &amp; join as a freelancer
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted dark:text-white/65">
            We do not have any direct job listings open at the moment. However,
            remote AI annotation, RLHF, coding, writing, and multilingual
            evaluation projects are assigned first to verified contributors in
            our talent pool. Register now, verify your email, and complete your
            freelancer profile so we can invite you as soon as matching projects
            launch.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/join-as-freelancer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:opacity-95 focus-ring"
            >
              Register &amp; Join as a Freelancer{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <a
              href={site.contributorWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-6 py-3 text-sm font-medium text-emerald-700 transition hover:bg-emerald-500/20 focus-ring dark:text-emerald-300"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Join WhatsApp
            </a>
            <a
              href={`mailto:${site.hrEmail}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-soft px-6 py-3 text-sm font-medium text-ink transition hover:border-blue/40 focus-ring dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
            >
              Email {site.hrEmail}
            </a>
          </div>
        </div>
      ) : (
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => (
            <Link
              key={role.id}
              href={`/careers/${role.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-white p-6 transition hover:-translate-y-1 hover:border-blue hover:shadow-lg focus-ring dark:border-white/10 dark:bg-ink"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-blue/10 px-2.5 py-0.5 font-medium text-blue dark:text-cyan">
                    {role.domain}
                  </span>
                  <span className="font-medium text-emerald-600 dark:text-emerald-300">
                    Remote · ${role.pay_rate}/hr
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-semibold text-ink dark:text-white">
                  {role.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted dark:text-white/60">
                  {role.description}
                </p>
                <p className="mt-3 text-xs text-muted dark:text-white/50">
                  Skills: {(role.required_skills || []).slice(0, 3).join(", ")}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-blue">
                View role details <ArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      )}

      {roles.length > 0 && (
        <div className="mt-12 rounded-3xl border border-border bg-soft p-8 dark:border-white/10 dark:bg-white/[0.03]">
          <h2 className="text-xl font-semibold text-ink dark:text-white">
            Don&apos;t see a role that matches your background?
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted dark:text-white/60">
            Register and join our freelancer network with Dense AI Technology
            Private Limited so your skills are ready for upcoming AI projects.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/join-as-freelancer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white"
            >
              Register &amp; Join as a Freelancer{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <a
              href={`mailto:${site.hrEmail}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-medium text-ink dark:border-white/10 dark:bg-ink dark:text-white"
            >
              Email {site.hrEmail}
            </a>
          </div>
        </div>
      )}
    </Section>
  );
}
