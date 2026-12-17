import type { Metadata } from "next";
import Image from "next/image";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Dense AI — AI Data Annotation, RLHF & LLM Evaluation India",
  description:
    "Dense AI delivers scalable AI data annotation, RLHF, and LLM evaluation for AI teams across India and globally. Collaborate on a pilot today.",
  path: "/",
  eyebrow: "Human Data Infrastructure",
  keywords: [
    "Dense AI",
    "Dense AI Technology Private Limited",
    "AI data annotation",
    "AI data annotation services India",
    "RLHF services India",
    "LLM evaluation",
    "Indian language data annotation",
    "human data infrastructure",
    "AI training data vendor",
  ],
});
import Link from "next/link";
import {
  ArrowRight,
  Database,
  Tag,
  Image as ImageIcon,
  Mic,
  Languages,
  ClipboardCheck,
  ThumbsUp,
  ShieldAlert,
  ShieldCheck,
  Lock,
  KeyRound,
  Search,
  PackageCheck,
  Settings2,
  Eye,
  type LucideIcon,
} from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { ServiceCard } from "@/components/service-card";
import { FounderCard } from "@/components/founder-card";
import { Faq } from "@/components/faq";
import { ProjectForm } from "@/components/project-form";
import {
  capabilities,
  faqs,
  founders,
  infraSteps,
  pilotSteps,
  qualityCards,
  qualitySteps,
  securityCards,
  services,
  site,
  whyPillars,
  workforcePillars,
} from "@/lib/config";
import { JsonLd } from "@/components/json-ld";
import { buildFaqSchema } from "@/lib/schema";

const serviceIconsBySlug: Record<string, LucideIcon> = {
  "data-collection": Database,
  "data-annotation": Tag,
  rlhf: ThumbsUp,
  "llm-evaluation": ClipboardCheck,
  "translation-localization": Languages,
  "content-moderation": ShieldAlert,
  "image-video": ImageIcon,
  "audio-speech": Mic,
  "quality-validation": ShieldCheck,
};

const securityIconsByKey: Record<(typeof securityCards)[number]["key"], LucideIcon> = {
  access: Lock,
  roles: KeyRound,
  audits: Search,
  delivery: PackageCheck,
  handling: Settings2,
  monitoring: Eye,
};

export default function Home() {
  return (
    <div id="top">
      <JsonLd data={buildFaqSchema(faqs)} />
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border bg-grid dark:border-white/10">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full glow-blue" />
        <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full glow-violet" />

        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-8 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:gap-14 lg:px-10 lg:py-24">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">
              Human data infrastructure for AI
            </p>

            <h1 className="mt-3 text-4xl font-semibold leading-[1.08] tracking-tight text-ink dark:text-white sm:text-5xl lg:text-6xl">
              AI Data Annotation &amp; RLHF.
              <br />
              <span className="text-gradient">Human data built for AI.</span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted dark:text-white/60 sm:mt-6 lg:text-lg">
              Dense AI powers high-accuracy{" "}
              <Link href="/services/data-annotation" className="text-ink underline decoration-blue/40 underline-offset-4 dark:text-white">
                AI data annotation
              </Link>
              ,{" "}
              <Link href="/services/rlhf" className="text-ink underline decoration-blue/40 underline-offset-4 dark:text-white">
                RLHF
              </Link>
              , and{" "}
              <Link href="/services/llm-evaluation" className="text-ink underline decoration-blue/40 underline-offset-4 dark:text-white">
                LLM evaluation
              </Link>{" "}
              workflows for AI teams—backed by domain-vetted contributors and
              multi-stage QA.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3.5 text-sm font-medium text-white transition-transform hover:scale-[1.02] focus-ring"
              >
                Collaborate With Us <ArrowRight size={16} aria-hidden="true" />
              </a>

              <Link
                href="/join-as-freelancer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-white px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-ink focus-ring dark:border-white/10 dark:bg-ink dark:text-white dark:hover:border-white/30"
              >
                Join as a Freelancer <ArrowRight size={16} aria-hidden="true" />
              </Link>

              <a
                href="#services"
                className="inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-medium text-muted transition-colors hover:text-ink focus-ring dark:text-white/70 dark:hover:text-white"
              >
                Explore Services <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-white px-4 py-6 shadow-[0_20px_60px_rgba(16,24,45,0.08)] dark:border-white/10 dark:bg-ink sm:px-8 sm:py-10">
              <div className="pointer-events-none absolute inset-0 bg-grid opacity-60 dark:opacity-20" />

              <div className="relative flex flex-col items-center gap-5 text-center">
                <Image
                  src="/logo.png"
                  alt="Dense AI human data annotation platform logo"
                  width={132}
                  height={132}
                  className="aspect-square h-20 w-20 object-contain sm:h-24 sm:w-24 lg:h-32 lg:w-32"
                  priority
                  fetchPriority="high"
                />

                <div className="relative grid w-full grid-cols-1 gap-2.5 min-[420px]:grid-cols-3 sm:gap-3">
                  <InfoChip label="Human" value="Data layer" />
                  <InfoChip label="Quality" value="Control" />
                  <InfoChip label="Scale" value="Workflows" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CAPABILITY STRIP */}
        <div className="border-t border-border bg-white dark:border-white/10 dark:bg-navy">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2.5 px-4 py-5 sm:gap-x-10 sm:px-6 sm:py-6 lg:px-10">
            {capabilities.map((item) => (
              <span
                key={item}
                className="text-xs font-medium uppercase tracking-wider text-muted dark:text-white/50"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* HUMAN DATA INFRASTRUCTURE WORKFLOW */}
      <Section>
        <SectionHeader
          heading="The operational layer behind better AI."
          description="Modern AI systems depend on high-quality human data. Dense AI manages the people, processes and quality systems required to collect, annotate and evaluate that data."
        />

        <div className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {infraSteps.map((step, index) => (
            <div key={step.number} className="relative">
              <div className="h-full rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink">
                <span className="text-xs font-medium text-blue">{step.number}</span>
                <h3 className="mt-2 text-sm font-semibold text-ink dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted dark:text-white/60">
                  {step.description}
                </p>
              </div>

              {index < infraSteps.length - 1 && (
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="absolute -right-4 top-1/2 hidden -translate-y-1/2 text-border dark:text-white/10 lg:block"
                />
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* SERVICES */}
      <Section
        id="services"
        className="border-t border-border bg-soft dark:border-white/10 dark:bg-white/[0.02]"
      >
        <SectionHeader
          label="Services"
          heading="AI data services built around your workflow."
          description="From raw data collection to final evaluation, Dense AI manages the human workflows behind AI development."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard
              key={service.slug}
              number={service.number}
              title={service.title}
              description={service.shortDescription}
              icon={serviceIconsBySlug[service.slug] ?? Database}
              href={`/services/${service.slug}`}
            />
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-5 text-sm font-medium text-blue">
          <Link href="/how-it-works" className="inline-flex items-center gap-1.5 hover:underline focus-ring">
            See how our workflow operates <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link href="/industries" className="inline-flex items-center gap-1.5 hover:underline focus-ring">
            Explore industries we serve <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link href="/pricing" className="inline-flex items-center gap-1.5 hover:underline focus-ring">
            Review engagement models &amp; pricing <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </Section>

      {/* WORKFORCE */}
      <Section id="workforce" className="border-t border-border dark:border-white/10">
        <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">
              Workforce
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink dark:text-white sm:text-4xl lg:text-5xl">
              A scalable human workforce.
            </h2>

            <p className="mt-4 text-base leading-relaxed text-muted dark:text-white/60 lg:text-lg">
              Large AI projects often require hundreds or thousands of human
              contributors. Dense AI manages contributor recruitment,
              qualification, training, task allocation, monitoring and quality
              control.
            </p>

            <div className="mt-8 space-y-5">
              {workforcePillars.map((pillar) => (
                <div key={pillar.title} className="border-l-2 border-blue pl-4">
                  <h3 className="text-sm font-semibold text-ink dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted dark:text-white/60">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <WorkforceNetwork />
        </div>
      </Section>

      {/* QUALITY */}
      <Section
        id="quality"
        className="border-t border-border bg-soft dark:border-white/10 dark:bg-white/[0.02]"
      >
        <SectionHeader
          label="Quality"
          heading="Quality is built into every workflow."
          description="The value of AI data depends on its accuracy. Dense AI builds quality control into each stage of the workflow."
        />

        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {qualitySteps.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-border bg-white p-4 text-center dark:border-white/10 dark:bg-ink"
            >
              <span className="text-xs font-medium text-blue">{step.number}</span>
              <p className="mt-1.5 text-sm font-medium text-ink dark:text-white">
                {step.title}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {qualityCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
            >
              <h3 className="text-base font-semibold text-ink dark:text-white">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* RESPONSIBLE DATA OPERATIONS */}
      <Section className="border-t border-border dark:border-white/10">
        <SectionHeader
          heading="Security designed around the project."
          description="Project-specific access, handling, monitoring and delivery requirements can be incorporated into the workflow."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {securityCards.map((card) => {
            const Icon = securityIconsByKey[card.key];
            return (
              <div
                key={card.title}
                className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-soft text-violet dark:bg-white/5">
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                </div>

                <h3 className="mt-4 text-base font-semibold text-ink dark:text-white">
                  {card.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </Section>

      {/* PILOT TO SCALE */}
      <Section className="border-t border-border bg-soft dark:border-white/10 dark:bg-white/[0.02]">
        <SectionHeader heading="From pilot to production." />

        <div className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {pilotSteps.map((step, index) => (
            <div key={step.number} className="relative">
              <div className="h-full rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink">
                <span className="text-xs font-medium text-blue">{step.number}</span>
                <h3 className="mt-2 text-base font-semibold text-ink dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted dark:text-white/60">
                  {step.description}
                </p>
              </div>

              {index < pilotSteps.length - 1 && (
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="absolute -right-4 top-1/2 hidden -translate-y-1/2 text-border dark:text-white/10 lg:block"
                />
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* WHY DENSE AI */}
      <Section className="border-t border-border dark:border-white/10">
        <SectionHeader heading="Why Dense AI?" />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyPillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-border bg-white p-6 dark:border-white/10 dark:bg-ink"
            >
              <h3 className="text-base font-semibold text-ink dark:text-white">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* FOUNDERS */}
      <Section
        id="founders"
        className="border-t border-border bg-soft dark:border-white/10 dark:bg-white/[0.02]"
      >
        <SectionHeader
          label="Our founders"
          heading="Leadership across technology, operations and business."
        />

        <div className="mt-12 space-y-4">
          {founders.map((founder) => (
            <FounderCard key={founder.name} {...founder} />
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <Section id="faq" className="border-t border-border dark:border-white/10">
        <SectionHeader heading="Frequently asked questions" align="center" />

        <div className="mx-auto mt-12 max-w-3xl">
          <Faq />
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-blue">
          <Link href="/blog/complete-guide-to-ai-data-annotation" className="hover:underline focus-ring">
            AI Data Annotation Guide
          </Link>
          <Link href="/blog/rlhf-explained-human-feedback-for-llms" className="hover:underline focus-ring">
            RLHF Explained
          </Link>
          <Link href="/blog/how-to-become-a-remote-ai-rater" className="hover:underline focus-ring">
            How to Become a Remote AI Rater
          </Link>
          <Link href="/blog/work-from-home-ai-jobs-guide" className="hover:underline focus-ring">
            Work From Home AI Jobs Guide
          </Link>
        </div>
      </Section>

      {/* CONTACT / INTAKE */}
      <Section
        id="contact"
        className="border-t border-border bg-soft dark:border-white/10 dark:bg-white/[0.02]"
      >
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">
              Client &amp; Vendor Collaboration
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink dark:text-white sm:text-4xl">
              Partner with Dense AI on your data &amp; delivery needs.
            </h2>

            <p className="mt-4 text-base leading-relaxed text-muted dark:text-white/60">
              Whether you are an AI team (Client) looking for human data
              workflows or a delivery partner (Vendor) exploring collaboration,
              share your requirements and capabilities below.
            </p>

            <a
              href={`mailto:${site.email}`}
              className="mt-6 inline-flex items-center gap-2 text-base font-medium text-blue focus-ring"
            >
              {site.email} <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          <ProjectForm />
        </div>
      </Section>

      {/* CAREERS / FREELANCERS */}
      <Section className="border-t border-border dark:border-white/10">
        <div className="rounded-3xl border border-border bg-ink px-5 py-10 text-center dark:border-white/10 sm:px-8 sm:py-14 lg:px-16">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-cyan">
            Freelancer &amp; Contributor Network
          </p>

          <h2 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">
            Join the Dense AI contributor network.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/70 lg:text-base">
            Register and get verified as a freelancer for paid data collection,
            annotation, evaluation, language and feedback projects — and join
            our official WhatsApp community for updates.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/join-as-freelancer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3.5 text-sm font-medium text-white transition-transform hover:scale-[1.02] focus-ring sm:w-auto"
            >
              Join as a Freelancer <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <a
              href={site.contributorWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-6 py-3.5 text-sm font-medium text-emerald-200 transition-colors hover:border-emerald-400 hover:bg-emerald-500/25 focus-ring sm:w-auto"
            >
              Join WhatsApp <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </Section>
    </div>
  );
}

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col justify-center rounded-xl border border-border bg-soft px-3 py-2.5 text-left dark:border-white/10 dark:bg-white/5 sm:min-h-[88px] sm:px-3.5 lg:px-4">
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted dark:text-white/50">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold leading-tight text-ink dark:text-white lg:text-base">
        {value}
      </p>
    </div>
  );
}

function WorkforceNetwork() {
  const nodes = [
    { top: "8%", left: "18%" },
    { top: "12%", left: "72%" },
    { top: "42%", left: "6%" },
    { top: "38%", left: "88%" },
    { top: "72%", left: "16%" },
    { top: "78%", left: "78%" },
  ];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-50 dark:opacity-20" />

      <div className="relative mx-auto flex h-60 max-w-sm items-center justify-center sm:h-72">
        {nodes.map((pos, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute h-3 w-3 rounded-full bg-cyan animate-node-pulse"
            style={{
              top: pos.top,
              left: pos.left,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}

        <div className="relative z-10 flex flex-col items-center justify-center rounded-2xl border border-border bg-soft px-6 py-5 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink dark:text-white">
            Dense AI
          </p>
          <p className="text-[11px] text-muted dark:text-white/50">
            Project management
          </p>
        </div>
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium uppercase tracking-wider text-muted dark:text-white/50">
        <span>Quality control</span>
        <ArrowRight size={14} aria-hidden="true" />
        <span>Final dataset</span>
      </div>
    </div>
  );
}
