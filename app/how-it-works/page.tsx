import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "How Dense AI Works — Pilot-to-Scale AI Data Workflows | Dense AI",
  description:
    "See how Dense AI scopes, qualifies raters, runs calibration pilots, and scales verified AI data annotation and RLHF delivery—and how freelancers join.",
  path: "/how-it-works",
  eyebrow: "How It Works",
});

const clientSteps = [
  {
    step: "01",
    title: "Scope & Rubric Design",
    body: "Share your target data format, taxonomy, languages, and acceptance criteria. We help convert edge cases into clear annotation or evaluation instructions.",
  },
  {
    step: "02",
    title: "Rater Qualification & Training",
    body: "Candidates from our verified freelancer pool are screened against domain skills, language fluency, and sample calibration tasks before touching production data.",
  },
  {
    step: "03",
    title: "Controlled Pilot & Calibration",
    body: "We execute an initial pilot batch, measure inter-annotator agreement against golden items, refine ambiguous rules, and lock QA thresholds.",
  },
  {
    step: "04",
    title: "Scaled Production & Delivery",
    body: "Dedicated project managers oversee multi-layer human review, spot audits, and clean schema-validated exports delivered on schedule.",
  },
];

const raterSteps = [
  {
    step: "01",
    title: "Register & Verify Email",
    body: "Create your freelancer account at Join as a Freelancer and confirm your email via a 6-digit OTP.",
  },
  {
    step: "02",
    title: "Submit Skills & Profile",
    body: "Add your coding, writing, medical, legal, translation, or annotation experience along with LinkedIn verification.",
  },
  {
    step: "03",
    title: "Human Verification Review",
    body: "Dense AI admins review every application and email you once your profile is verified—unlocking the Rater Dashboard.",
  },
  {
    step: "04",
    title: "Apply, Work & Track Payouts",
    body: "Browse skill-matched AI projects, submit assigned tasks, review quality scores, and track payouts directly inside your dashboard.",
  },
];

export default function HowItWorksPage() {
  return (
    <Section>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "How It Works", href: "/how-it-works" },
        ]}
      />

      <SectionHeader
        as="h1"
        label="How It Works"
        heading="From pilot calibration to verified AI data at scale."
        description="Dense AI connects structured project management for AI teams with a transparent, verification-first onboarding pipeline for remote freelancers."
      />

      <div className="mt-14">
        <h2 className="text-2xl font-semibold text-ink dark:text-white">
          For AI Teams &amp; Vendors
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {clientSteps.map((s) => (
            <div
              key={s.step}
              className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
            >
              <span className="text-xs font-medium text-blue">{s.step}</span>
              <h3 className="mt-2 text-base font-semibold text-ink dark:text-white">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-14">
        <h2 className="text-2xl font-semibold text-ink dark:text-white">
          For Remote Freelancers &amp; AI Raters
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {raterSteps.map((s) => (
            <div
              key={s.step}
              className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
            >
              <span className="text-xs font-medium text-cyan">{s.step}</span>
              <h3 className="mt-2 text-base font-semibold text-ink dark:text-white">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-14">
        <h2 className="text-2xl font-semibold text-ink dark:text-white">
          How does Dense AI compare to crowd marketplaces and in-house teams?
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted dark:text-white/60">
          Dense AI combines screened domain specialists with dedicated QA
          calibration, giving AI teams faster pilot ramp-up than building an
          in-house labeling ops org while avoiding the high error variance of
          unmanaged crowd marketplaces.
        </p>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-white dark:border-white/10 dark:bg-ink">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted dark:border-white/10 dark:text-white/50">
              <tr>
                <th className="px-4 py-3 sm:px-5">Dimension</th>
                <th className="px-4 py-3 text-blue dark:text-cyan sm:px-5">Dense AI Managed Workflows</th>
                <th className="px-4 py-3 sm:px-5">Unmanaged Crowd Platforms</th>
                <th className="px-4 py-3 sm:px-5">Pure In-House Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs dark:divide-white/10">
              <tr>
                <td className="px-5 py-3.5 font-medium text-ink dark:text-white">Rater Vetting</td>
                <td className="px-5 py-3.5">Email OTP + human qualification &amp; skill checks</td>
                <td className="px-5 py-3.5">Self-serve open signups</td>
                <td className="px-5 py-3.5">Full HR recruiting cycle</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-medium text-ink dark:text-white">QA Architecture</td>
                <td className="px-5 py-3.5">Pilot calibration + multi-layer human review</td>
                <td className="px-5 py-3.5">Majority vote only</td>
                <td className="px-5 py-3.5">Requires internal tooling &amp; QA leads</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-medium text-ink dark:text-white">Multilingual &amp; Domain Depth</td>
                <td className="px-5 py-3.5">Coding, medical, legal, Indian &amp; global locales</td>
                <td className="px-5 py-3.5">Inconsistent specialist supply</td>
                <td className="px-5 py-3.5">Slow to hire per language</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-medium text-ink dark:text-white">Time to Pilot</td>
                <td className="px-5 py-3.5">Days via structured scoping</td>
                <td className="px-5 py-3.5">Fast setup, high rework</td>
                <td className="px-5 py-3.5">Weeks to months</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap gap-4 text-sm font-medium text-blue">
        <Link href="/services" className="hover:underline">
          Browse AI data services
        </Link>
        <Link href="/quality" className="hover:underline">
          Quality &amp; validation layers
        </Link>
        <Link href="/pricing" className="hover:underline">
          Engagement models &amp; pricing
        </Link>
        <Link href="/careers" className="hover:underline">
          View open AI rater jobs
        </Link>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white dark:bg-white dark:text-ink"
        >
          Request a Pilot Quote <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link
          href="/join-as-freelancer"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white"
        >
          Join as a Freelancer <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </Section>
  );
}
