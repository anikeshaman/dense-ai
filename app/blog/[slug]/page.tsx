import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { blogPosts } from "@/lib/blog";
import { buildPageMetadata } from "@/lib/seo";
import { buildBlogPostingSchema, buildFaqSchema } from "@/lib/schema";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) {
    return buildPageMetadata({
      title: "Article Not Found — Dense AI",
      description: "The requested blog article was not found.",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: post.metaTitle,
    description: post.description,
    path: `/blog/${post.slug}`,
    eyebrow: post.primaryKeyword,
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <Section>
      <JsonLd data={buildBlogPostingSchema(post)} />
      <JsonLd data={buildFaqSchema(post.faqs)} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title, href: `/blog/${post.slug}` },
        ]}
      />

      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue focus-ring"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back to all guides
      </Link>

      <article className="mt-6 max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">
          {post.primaryKeyword} · {post.readTime}
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink dark:text-white sm:text-4xl lg:text-5xl">
          {post.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted dark:text-white/60">
          <span>
            Author:{" "}
            <a
              href={post.author.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue underline"
            >
              {post.author.name}
            </a>{" "}
            ({post.author.role})
          </span>
          <span>·</span>
          <span>Last updated: {post.updatedAt}</span>
        </div>

        <div className="mt-8 rounded-2xl border border-blue/30 bg-blue/5 p-5 dark:border-cyan/30 dark:bg-cyan/10">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue dark:text-cyan">
            TL;DR Summary
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink dark:text-white/90">
            {post.tldr}
          </p>
        </div>

            <div className="mt-8 space-y-6">
              {post.sections.map((sec) => (
                <section key={sec.heading}>
                  <h2 className="text-2xl font-semibold text-ink dark:text-white">
                    {sec.heading}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-muted dark:text-white/70">
                    {sec.answerFirst}
                  </p>
                  {sec.bullets && (
                    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted dark:text-white/70">
                      {sec.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {post.citations.length > 0 && (
              <div className="mt-10 rounded-2xl border border-border bg-soft p-5 dark:border-white/10 dark:bg-white/[0.03]">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-ink dark:text-white">
                  Sources &amp; Citations
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs text-blue">
                  {post.citations.map((c) => (
                    <li key={c.url}>
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {c.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

        <div className="mt-12">
          <h2 className="text-2xl font-semibold text-ink dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-4">
            {post.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-border bg-white p-5 dark:border-white/10 dark:bg-ink"
              >
                <h3 className="text-sm font-semibold text-ink dark:text-white">
                  {faq.question}
                </h3>
                <p className="mt-1.5 text-sm text-muted dark:text-white/60">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 rounded-3xl border border-border bg-ink p-8 text-white dark:border-white/10">
          <h2 className="text-2xl font-semibold">
            Work with Dense AI or join as a verified rater
          </h2>
          <p className="mt-2 text-sm text-white/70">
            Explore our{" "}
            <Link href="/services/data-annotation" className="text-cyan underline">
              AI data annotation services
            </Link>
            ,{" "}
            <Link href="/services/rlhf" className="text-cyan underline">
              RLHF workflows
            </Link>
            , or{" "}
            <Link href="/careers" className="text-cyan underline">
              open AI rater roles
            </Link>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-ink"
            >
              Request a Quote <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href="/join-as-freelancer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-5 py-3 text-sm font-medium text-white"
            >
              Join as a Freelancer
            </Link>
          </div>
        </div>
      </article>
    </Section>
  );
}
