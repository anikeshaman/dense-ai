"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1 && (total === undefined || total <= 10)) return null;

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted dark:border-white/10 dark:text-white/60">
      <span>
        Page {page} of {Math.max(1, totalPages)}
        {total !== undefined ? ` (${total} total)` : ""}
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-3 py-1.5 font-medium text-ink disabled:opacity-40 focus-ring dark:border-white/10 dark:bg-ink dark:text-white"
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-3 py-1.5 font-medium text-ink disabled:opacity-40 focus-ring dark:border-white/10 dark:bg-ink dark:text-white"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
