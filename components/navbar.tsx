"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { nav } from "@/lib/config";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-navy/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2 focus-ring">
          <Image
            src="/logo-mark.png"
            alt="Dense AI"
            width={44}
            height={44}
            className="h-9 w-9 object-contain sm:h-10 sm:w-10 lg:h-11 lg:w-11"
          />
          <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-ink dark:text-white">
            Dense AI
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-4 lg:flex xl:gap-6">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-sm font-medium text-muted transition-colors hover:text-ink focus-ring dark:text-white/60 dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <Link
            href="/login"
            className="whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:text-ink focus-ring dark:text-white/70 dark:hover:text-white"
          >
            Login
          </Link>
          <Link
            href="/join-as-freelancer"
            className="whitespace-nowrap rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-5 py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.03] focus-ring"
          >
            Join as a Freelancer
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="rounded-md p-2 text-ink focus-ring lg:hidden dark:text-white"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div
        className={`overflow-hidden border-t border-border bg-white transition-[max-height] duration-300 ease-out dark:border-white/10 dark:bg-navy lg:hidden ${
          open ? "max-h-[calc(100dvh-4.25rem)] overflow-y-auto" : "max-h-0"
        }`}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1 px-4 py-4 sm:px-6">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-2.5 text-base font-medium text-ink focus-ring dark:text-white"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/login"
            onClick={() => setOpen(false)}
            className="rounded-md px-2 py-2.5 text-base font-medium text-muted focus-ring dark:text-white/70"
          >
            Login
          </Link>
          <Link
            href="/join-as-freelancer"
            onClick={() => setOpen(false)}
            className="mt-2 rounded-full bg-gradient-to-r from-blue via-violet to-cyan px-5 py-3 text-center text-sm font-medium text-white focus-ring"
          >
            Join as a Freelancer
          </Link>
        </nav>
      </div>
    </header>
  );
}
