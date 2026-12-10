import Image from "next/image";
import Link from "next/link";
import { footerLinks, site } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white dark:border-white/10 dark:bg-navy">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr] lg:gap-10">
          {/* BRAND */}
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2 focus-ring">
              <Image
                src="/logo-mark.png"
                alt="Dense AI logo"
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
              <span className="text-base font-semibold text-ink dark:text-white">
                {site.name}
              </span>
            </Link>

            <p className="mt-3 max-w-xs text-sm text-muted dark:text-white/60">
              {site.tagline}
            </p>
            <p className="mt-2 text-xs font-medium text-ink/80 dark:text-white/75">
              {site.legalName}
            </p>
          </div>

          {/* NAVIGATION */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted dark:text-white/50">
              Navigation
            </p>

            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
              {footerLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted transition-colors hover:text-ink focus-ring dark:text-white/60 dark:hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CONTACT */}
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-muted dark:text-white/50">
              Contact
            </p>

            <div className="mt-4 space-y-3">
              <a
                href={`mailto:${site.email}`}
                className="block break-all text-sm text-muted transition-colors hover:text-ink focus-ring dark:text-white/60 dark:hover:text-white"
              >
                {site.email}
              </a>

              <a
                href={`mailto:${site.hrEmail}`}
                className="block break-all text-sm text-muted transition-colors hover:text-ink focus-ring dark:text-white/60 dark:hover:text-white"
              >
                {site.hrEmail}
              </a>

              <address className="not-italic break-words text-xs leading-relaxed text-muted dark:text-white/60">
                {site.address}
              </address>

              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink focus-ring dark:text-white/60 dark:hover:text-white"
              >
                <span>LinkedIn</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="mt-6 flex gap-4">
              <Link
                href="/privacy"
                className="text-sm text-muted transition-colors hover:text-ink focus-ring dark:text-white/60 dark:hover:text-white"
              >
                Privacy
              </Link>

              <Link
                href="/terms"
                className="text-sm text-muted transition-colors hover:text-ink focus-ring dark:text-white/60 dark:hover:text-white"
              >
                Terms
              </Link>
            </div>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="mt-12 border-t border-border pt-6 dark:border-white/10">
          <p className="text-xs text-muted dark:text-white/50">
            © 2026 {site.legalName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
