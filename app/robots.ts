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
  "/*?*next=",
  "/*?*edit=",
  "/*?*filter=",
  "/*?*sort=",
  "/*?*page=",
  "/*?*review=",
  "/*?*section=",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/og", "/api/og?*"],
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
        allow: ["/", "/api/og", "/api/og?*"],
        disallow: DISALLOWED,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
