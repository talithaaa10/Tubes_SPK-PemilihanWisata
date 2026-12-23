"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export const inputClass =
  "block w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 transition-colors hover:border-slate-300 focus-visible:border-rose focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose/20 disabled:bg-slate-50 aria-[invalid=true]:border-rose-deep";

interface FieldProps {
  label: string;
  hint?: string;
  error?: string | null;
  className?: string;
  children: (props: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
}

export function Field({ label, hint, error, className, children }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  const describedBy = [hint && !error ? hintId : null, error ? errId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      {children({ id, describedBy, invalid: !!error })}
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-[13px] leading-snug text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} role="alert" className={cn("mt-1.5 text-[13px] font-semibold text-rose-deep")}>
          {error}
        </p>
      )}
    </div>
  );
}
