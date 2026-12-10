import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { blogPosts } from "@/lib/blog";
import { buildItemListSchema } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "AI Data Annotation, RLHF & Rater Guides Blog | Dense AI",
  description:
    "Read practical guides on AI data annotation, RLHF alignment, LLM evaluation, and becoming a verified remote AI rater from the Dense AI team.",
  path: "/blog",
  eyebrow: "Dense AI Blog",
});

export default function BlogPage() {
  return (
    <Section>
      <JsonLd
        data={buildItemListSchema(
          "Dense AI Guides & Blog",
          blogPosts.map((p) => ({
            name: p.title,
            path: `/blog/${p.slug}`,
            description: p.description,
          }))
        )}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
        ]}
      />

      <SectionHeader
        as="h1"
        label="Resources & Guides"
        heading="Insights on AI data annotation, RLHF & human evaluation."
        description="Written by the Dense AI team for ML engineering leads building higher-accuracy models and freelancers starting remote AI rater work."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {blogPosts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-white p-6 transition hover:-translate-y-1 hover:border-blue hover:shadow-lg focus-ring dark:border-white/10 dark:bg-ink"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-muted dark:text-white/50">
                <span className="font-medium text-blue">{post.primaryKeyword}</span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-ink dark:text-white">
                {post.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">
                {post.description}
              </p>
            </div>

            <div className="mt-5 border-t border-border pt-4 text-xs dark:border-white/10">
              <p className="font-medium text-ink dark:text-white">
                By {post.author.name}
              </p>
              <p className="text-muted dark:text-white/50">
                Updated {post.updatedAt}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 font-medium text-blue">
                Read guide <ArrowRight size={14} aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}
