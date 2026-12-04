#!/usr/bin/env node

/**
 * Automated SEO QA Verification Runner for Dense AI.
 * Usage: node scripts/seo-qa.mjs [baseUrl]
 */

const baseUrl = (process.argv[2] || process.env.BASE_URL || "http://localhost:3199").replace(/\/$/, "");

const publicRoutes = [
  "/",
  "/services",
  "/services/rlhf",
  "/industries",
  "/industries/software-engineering-coding-ai",
  "/how-it-works",
  "/pricing",
  "/join-as-freelancer",
  "/careers",
  "/blog",
  "/blog/work-from-home-ai-jobs-guide",
  "/about",
  "/contact",
];

const noindexRoutes = [
  "/admin",
  "/rater/dashboard",
  "/login",
  "/verification-status",
];

const failures = [];
let passed = 0;

function check(condition, message) {
  if (condition) {
    passed += 1;
  } else {
    failures.push(message);
  }
}

async function fetchPage(path) {
  const res = await fetch(`${baseUrl}${path}`, { redirect: "manual" });
  const text = await res.text();
  return { res, text };
}

async function main() {
  console.log(`Running Dense AI SEO QA against ${baseUrl}...\n`);

  for (const route of publicRoutes) {
    const { res, text } = await fetchPage(route);
    check(res.status === 200, `${route}: expected HTTP 200, got ${res.status}`);

    const titleMatch = text.match(/<title>([^<]+)<\/title>/i);
    check(Boolean(titleMatch?.[1]?.trim()), `${route}: missing <title>`);

    const descMatch = text.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i);
    check(Boolean(descMatch?.[1]?.trim()), `${route}: missing meta description`);

    const canonicalMatch = text.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
    check(Boolean(canonicalMatch?.[1]?.trim()), `${route}: missing canonical link`);

    const h1Matches = text.match(/<h1[\s>]/gi) || [];
    check(h1Matches.length === 1, `${route}: expected 1 <h1>, found ${h1Matches.length}`);

    const robotsMeta = text.match(/<meta[^>]+name="robots"[^>]+content="([^"]+)"/i)?.[1] || "";
    const xRobots = res.headers.get("x-robots-tag") || "";
    check(
      !robotsMeta.toLowerCase().includes("noindex") && !xRobots.toLowerCase().includes("noindex"),
      `${route}: public route must NOT be noindex`
    );

    const ldMatches = [...text.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    check(ldMatches.length >= 1, `${route}: expected JSON-LD script block`);
    for (const m of ldMatches) {
      try {
        JSON.parse(m[1]);
        passed += 1;
      } catch {
        failures.push(`${route}: invalid JSON-LD block`);
      }
    }
  }

  for (const route of noindexRoutes) {
    const { res, text } = await fetchPage(route);
    const xRobots = (res.headers.get("x-robots-tag") || "").toLowerCase();
    const metaRobots = (text.match(/<meta[^>]+name="robots"[^>]+content="([^"]+)"/i)?.[1] || "").toLowerCase();
    check(
      xRobots.includes("noindex") || metaRobots.includes("noindex") || (res.status >= 300 && res.status < 400),
      `${route}: private/auth route missing noindex protection (status ${res.status})`
    );
  }

  // Robots.txt
  const robots = await fetchPage("/robots.txt");
  check(robots.res.status === 200, "/robots.txt: expected 200");
  check(robots.text.includes("Sitemap:"), "/robots.txt: missing Sitemap directive");
  check(robots.text.includes("Allow: /api/og"), "/robots.txt: should allow /api/og");

  // Sitemaps
  const sitemapIndex = await fetchPage("/sitemap.xml");
  check(sitemapIndex.res.status === 200, "/sitemap.xml: expected 200");
  check(sitemapIndex.text.includes("/sitemaps/pages.xml"), "/sitemap.xml: missing pages.xml");
  check(sitemapIndex.text.includes("/sitemaps/jobs.xml"), "/sitemap.xml: missing jobs.xml");

  const pagesSitemap = await fetchPage("/sitemaps/pages.xml");
  check(pagesSitemap.res.status === 200, "/sitemaps/pages.xml: expected 200");
  check(
    pagesSitemap.text.includes("/industries/software-engineering-coding-ai"),
    "/sitemaps/pages.xml: missing programmatic industry URL"
  );

  // LLMs.txt, manifest & 404
  const llms = await fetchPage("/llms.txt");
  check(llms.res.status === 200 && llms.text.includes("Dense AI Technology Private Limited"), "/llms.txt: invalid");

  const manifest = await fetchPage("/manifest.webmanifest");
  check(manifest.res.status === 200, "/manifest.webmanifest: expected 200");

  const notFound = await fetchPage("/non-existent-seo-qa-check-404");
  check(notFound.res.status === 404, `/non-existent-seo-qa-check-404: expected 404, got ${notFound.res.status}`);

  console.log(`SEO QA checks passed: ${passed}`);
  if (failures.length > 0) {
    console.error(`SEO QA failures (${failures.length}):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log("ALL SEO QA CHECKS PASSED!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
