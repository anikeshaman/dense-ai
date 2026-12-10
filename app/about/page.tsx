import type { Metadata } from "next";
import Link from "next/link";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FounderCard } from "@/components/founder-card";
import { JsonLd } from "@/components/json-ld";
import { founders, site } from "@/lib/config";
import { buildAboutPageSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Dense AI Technology Pvt Ltd — Human Data Ops | Dense AI",
  description:
    "Learn how Dense AI Technology Private Limited builds managed human data annotation, RLHF, and quality workflows for global AI teams. Meet our founders.",
  path: "/about",
  eyebrow: "About Dense AI",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={buildAboutPageSchema()} />
      <Section>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "About", href: "/about" },
          ]}
        />
        <SectionHeader
          as="h1"
          label="About"
          heading="Human operations for the data layer behind AI."
          description="Dense AI focuses on the people, workflows and quality systems required to produce useful human data for AI teams."
        />

        <div className="mt-12 max-w-3xl space-y-5 text-base leading-relaxed text-muted dark:text-white/60">
          <p>
            The operating model is built around project-specific requirements
            rather than one fixed workforce or annotation recipe.
          </p>

          <p>
            Projects can move from a controlled pilot into larger production
            after instructions, contributor requirements and quality checks
            have been validated.
          </p>

          <p>
            Headquartered at {site.address}, {site.legalName} supports AI teams
            and remote contributors across India, the United States, and global
            markets.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-5 text-sm font-medium text-blue">
          <Link href="/services" className="hover:underline">
            Explore AI data services
          </Link>
          <Link href="/how-it-works" className="hover:underline">
            See how workflows operate
          </Link>
          <Link href="/join-as-freelancer" className="hover:underline">
            Join as a Freelancer
          </Link>
          <Link href="/contact" className="hover:underline">
            Client &amp; Vendor Collaboration
          </Link>
        </div>
      </Section>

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
    </>
  );
}
