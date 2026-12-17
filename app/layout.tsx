import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { JsonLd } from "@/components/json-ld";
import { AnalyticsScripts } from "@/components/analytics-scripts";
import { site } from "@/lib/config";
import { absoluteUrl, getSiteUrl, ogImageUrl } from "@/lib/seo";
import { buildOrganizationSchema, buildWebSiteSchema } from "@/lib/schema";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const siteUrl = getSiteUrl();
const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined;
const bingVerification =
  process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() || undefined;
const defaultOg = ogImageUrl({
  title: "Human Data Infrastructure for AI",
  eyebrow: "Dense AI",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F9FC" },
    { media: "(prefers-color-scheme: dark)", color: "#081126" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Dense AI — AI Data Annotation, RLHF & LLM Evaluation India",
  description:
    "Dense AI delivers scalable AI data annotation, RLHF, and LLM evaluation for AI teams across India and globally. Collaborate on a pilot today.",
  keywords: [
    "AI data annotation",
    "AI data annotation services India",
    "RLHF",
    "LLM evaluation",
    "AI training data",
    "human data infrastructure",
  ],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon", sizes: "32x32", type: "image/png" },
      { url: "/logo-mark.png", sizes: "128x113", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  alternates: {
    canonical: absoluteUrl("/"),
    languages: {
      "en-IN": absoluteUrl("/"),
      "en-US": absoluteUrl("/"),
      "x-default": absoluteUrl("/"),
    },
  },
  openGraph: {
    title: "Dense AI — AI Data Annotation, RLHF & LLM Evaluation India",
    description:
      "Dense AI delivers scalable AI data annotation, RLHF, and LLM evaluation for AI teams across India and globally. Collaborate on a pilot today.",
    url: absoluteUrl("/"),
    siteName: site.name,
    images: [{ url: defaultOg, width: 1200, height: 630, alt: "Dense AI" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dense AI — AI Data Annotation, RLHF & LLM Evaluation India",
    description:
      "Dense AI delivers scalable AI data annotation, RLHF, and LLM evaluation for AI teams across India and globally. Collaborate on a pilot today.",
    images: [defaultOg],
  },
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
        },
      }
    : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <JsonLd data={buildOrganizationSchema()} />
        <JsonLd data={buildWebSiteSchema()} />
        <Navbar />
        <main id="main-content">{children}</main>
        <Footer />
        <AnalyticsScripts />
      </body>
    </html>
  );
}
