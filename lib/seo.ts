import type { Metadata } from "next";
import { site } from "@/lib/config";

export const DEFAULT_SITE_URL = "https://dense-ai.vercel.app";

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    DEFAULT_SITE_URL;
  return configured.replace(/\/+$/, "");
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? base : `${base}${normalized}`;
}

export function ogImageUrl({
  title,
  eyebrow = "Dense AI",
}: {
  title: string;
  eyebrow?: string;
}): string {
  const params = new URLSearchParams({
    title: title.slice(0, 90),
    eyebrow: eyebrow.slice(0, 40),
  });
  return absoluteUrl(`/api/og?${params.toString()}`);
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  eyebrow,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  eyebrow?: string;
  noIndex?: boolean;
}): Metadata {
  const canonical = absoluteUrl(path);
  const ogImage = ogImageUrl({ title, eyebrow });

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical,
      ...(noIndex
        ? {}
        : {
            languages: {
              "en-IN": canonical,
              "en-US": canonical,
              "x-default": canonical,
            },
          }),
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: site.name,
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${title} — ${site.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
