"use client";

import { useState, KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";

export function TagInput({
  label,
  values,
  onChange,
  suggestions = [],
  placeholder = "Type and press Enter",
  error,
  required,
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  suggestions?: readonly string[];
  placeholder?: string;
  error?: string;
  required?: boolean;
}) {
  const [draft, setDraft] = useState("");

  function addTag(raw: string) {
    const clean = raw.trim();
    if (!clean) return;
    if (values.some((v) => v.toLowerCase() === clean.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...values, clean]);
    setDraft("");
  }

  function removeTag(target: string) {
    onChange(values.filter((v) => v !== target));
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(draft);
    }
  }

  return (
    <div>
      <label className="text-sm font-medium text-ink dark:text-white">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>

      {values.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {values.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-full border border-blue/30 bg-blue/10 px-3 py-1 text-xs font-medium text-blue dark:border-cyan/30 dark:bg-cyan/10 dark:text-cyan"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Remove ${tag}`}
                className="rounded-full p-0.5 hover:bg-blue/20 focus-ring"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-ink outline-none focus-ring dark:bg-navy dark:text-white ${
            error ? "border-red-400" : "border-border dark:border-white/10"
          }`}
        />
        <button
          type="button"
          onClick={() => addTag(draft)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-soft px-3 py-2 text-xs font-medium text-ink hover:border-ink focus-ring dark:border-white/10 dark:bg-white/5 dark:text-white"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions
            .filter(
              (s) => !values.some((v) => v.toLowerCase() === s.toLowerCase())
            )
            .slice(0, 10)
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addTag(s)}
                className="rounded-full border border-border bg-white px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-blue hover:text-blue focus-ring dark:border-white/10 dark:bg-ink dark:text-white/60 dark:hover:text-cyan"
              >
                + {s}
              </button>
            ))}
        </div>
      )}

      {error && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
