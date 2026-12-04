import Image from "next/image";
import type { Founder } from "@/lib/config";

export function FounderCard({
  name,
  role,
  focus,
  image,
  linkedin,
}: Founder) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-white p-4 dark:border-white/10 dark:bg-ink sm:flex-row sm:items-center">
      <Image
        src={image}
        alt={`Photo of ${name}`}
        width={72}
        height={72}
        className="h-[72px] w-[72px] shrink-0 rounded-xl object-cover"
      />

      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-ink dark:text-white">{name}</h3>
        <p className="mt-1 text-sm font-medium text-blue">{role}</p>
        <p className="mt-1 text-sm text-muted dark:text-white/60">{focus}</p>
      </div>

      <a
        href={linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center justify-center rounded-full border border-blue/30 px-4 py-2 text-sm font-medium text-blue transition-colors hover:border-blue hover:bg-blue/5 focus-ring"
      >
        LinkedIn <span aria-hidden="true" className="ml-1">↗</span>
      </a>
    </div>
  );
}
