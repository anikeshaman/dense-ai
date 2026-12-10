import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProjectForm } from "@/components/project-form";
import { JsonLd } from "@/components/json-ld";
import { site } from "@/lib/config";
import { buildContactPageSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Client & Vendor Collaboration — Request Quote | Dense AI",
  description:
    "Collaborate with Dense AI as an AI team (Client) or delivery partner (Vendor). Share your project scope, languages, and timeline for a quote.",
  path: "/contact",
  eyebrow: "Collaborate",
});

export default function ContactPage() {
  return (
    <Section>
      <JsonLd data={buildContactPageSchema()} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Contact", href: "/contact" },
        ]}
      />
      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">
            Client &amp; Vendor Collaboration
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink dark:text-white sm:text-5xl">
            Partner with Dense AI on your data &amp; delivery needs.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted dark:text-white/60">
            Whether you are an AI team (Client) or a delivery partner (Vendor),
            share your requirements, volume, languages and timeline below.
          </p>
          <div className="mt-6 space-y-2">
            <a
              href={`mailto:${site.email}`}
              className="flex items-center gap-2 text-base font-medium text-blue focus-ring"
            >
              {site.email}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <p className="text-sm text-muted dark:text-white/60">
              HR &amp; freelancer inquiries:{" "}
              <a
                href={`mailto:${site.hrEmail}`}
                className="font-medium text-blue hover:underline focus-ring"
              >
                {site.hrEmail}
              </a>
            </p>
          </div>
        </div>

        <ProjectForm />
      </div>
    </Section>
  );
}
