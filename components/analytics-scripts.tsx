"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";
const VALID_GA_ID = /^G-[A-Z0-9]+$/i.test(GA_ID) ? GA_ID : "";

/** Loads GA4 asynchronously after hydration on public/onboarding routes when NEXT_PUBLIC_GA_MEASUREMENT_ID is set. */
export function AnalyticsScripts() {
  const pathname = usePathname();
  if (!VALID_GA_ID || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${VALID_GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${VALID_GA_ID}', { anonymize_ip: true, cookie_flags: 'SameSite=None;Secure' });`}
      </Script>
    </>
  );
}
