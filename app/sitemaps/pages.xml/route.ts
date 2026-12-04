import { NextResponse } from "next/server";
import { serviceDetails } from "@/lib/config";
import { blogPosts } from "@/lib/blog";
import { industryDetails, isIndustryIndexable } from "@/lib/industries";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const base = getSiteUrl();
  const lastmod = new Date().toISOString();

  const staticRoutes = [
    { path: "/", priority: "1.0", changefreq: "weekly" },
    { path: "/services", priority: "0.9", changefreq: "weekly" },
    { path: "/join-as-freelancer", priority: "0.9", changefreq: "weekly" },
    { path: "/industries", priority: "0.85", changefreq: "monthly" },
    { path: "/how-it-works", priority: "0.85", changefreq: "monthly" },
    { path: "/pricing", priority: "0.85", changefreq: "monthly" },
    { path: "/workforce", priority: "0.8", changefreq: "monthly" },
    { path: "/quality", priority: "0.8", changefreq: "monthly" },
    { path: "/solutions", priority: "0.8", changefreq: "monthly" },
    { path: "/blog", priority: "0.85", changefreq: "weekly" },
    { path: "/about", priority: "0.7", changefreq: "monthly" },
    { path: "/careers", priority: "0.85", changefreq: "weekly" },
    { path: "/contributors", priority: "0.6", changefreq: "monthly" },
    { path: "/contact", priority: "0.7", changefreq: "monthly" },
    { path: "/privacy", priority: "0.3", changefreq: "yearly" },
    { path: "/terms", priority: "0.3", changefreq: "yearly" },
    ...serviceDetails.map((s) => ({
      path: `/services/${s.slug}`,
      priority: "0.85",
      changefreq: "monthly",
    })),
    ...industryDetails
      .filter(isIndustryIndexable)
      .map((i) => ({
        path: `/industries/${i.slug}`,
        priority: "0.8",
        changefreq: "monthly",
      })),
    ...blogPosts.map((p) => ({
      path: `/blog/${p.slug}`,
      priority: "0.8",
      changefreq: "monthly",
    })),
  ];

  const urls = staticRoutes
    .map(
      (r) => `  <url>
    <loc>${escapeXml(r.path === "/" ? base : `${base}${r.path}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
