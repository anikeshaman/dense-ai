import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const DISALLOWED = [
  "/admin",
  "/admin/",
  "/rater",
  "/rater/",
  "/dashboard",
  "/dashboard/",
  "/api/",
  "/login",
  "/verification-status",
  "/*?*",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/og"],
        disallow: DISALLOWED,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "GPTBot",
          "PerplexityBot",
          "ClaudeBot",
        ],
        allow: ["/", "/api/og"],
        disallow: DISALLOWED,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
