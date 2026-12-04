import { ReactNode } from "react";

export function Section({
  id,
  className = "",
  innerClassName = "",
  children,
}: {
  id?: string;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={className}>
      <div className={`mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-24 ${innerClassName}`}>
        {children}
      </div>
    </section>
  );
}

export function SectionHeader({
  label,
  heading,
  description,
  align = "left",
  as = "h2",
}: {
  label?: string;
  heading: string;
  description?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
}) {
  const HeadingTag = as;
  const headingClass =
    as === "h1"
      ? "mt-3 text-3xl font-semibold tracking-tight text-ink dark:text-white sm:text-4xl lg:text-5xl"
      : "mt-3 text-2xl font-semibold tracking-tight text-ink dark:text-white sm:text-4xl lg:text-5xl";

  return (
    <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {label && (
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue">{label}</p>
      )}
      <HeadingTag className={headingClass}>{heading}</HeadingTag>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-muted dark:text-white/60 lg:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
