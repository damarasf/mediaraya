"use client";

import type { ReactNode, SelectHTMLAttributes } from "react";
import { CaretDown } from "@phosphor-icons/react";

/** Select native: paling ramah keyboard, pembaca layar, dan pemilih bawaan HP. */
export function SelectField({
  id, label, children, ...rest
}: { id: string; label: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink-2">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className="h-12 w-full appearance-none rounded-[var(--radius-control)] border border-line-strong bg-paper pl-3.5 pr-10 text-base text-ink transition-colors hover:border-ink-2 disabled:opacity-60"
          {...rest}
        >
          {children}
        </select>
        <CaretDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}
