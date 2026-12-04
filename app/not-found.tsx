import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Page Not Found — Dense AI",
  description: "The requested page could not be found on Dense AI.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <Section innerClassName="py-24 text-center lg:py-32">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">
        404 · Page not found
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink dark:text-white sm:text-5xl">
        We couldn&apos;t find that page.
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted dark:text-white/60">
        The link may have moved or been updated. Explore our AI data annotation
        services, join as a freelancer, or reach out to our team below.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white focus-ring dark:bg-white dark:text-ink"
        >
          Back to Home <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link
          href="/services"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-medium text-ink focus-ring dark:border-white/10 dark:bg-ink dark:text-white"
        >
          Explore Services
        </Link>
        <Link
          href="/join-as-freelancer"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-6 py-3 text-sm font-medium text-white focus-ring"
        >
          Join as a Freelancer
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-medium text-ink focus-ring dark:border-white/10 dark:bg-ink dark:text-white"
        >
          Contact Us
        </Link>
      </div>
    </Section>
  );
}
