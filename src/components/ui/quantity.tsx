"use client";

import { Minus, Plus } from "lucide-react";

export function Quantity({ value, max, onChange, label = "Quantity", size = "md" }: { value: number; max: number; onChange: (n: number) => void; label?: string; size?: "sm" | "md" }) {
  const box = size === "sm" ? "size-11" : "size-12";
  return (
    <div className="inline-flex items-center rounded-md border border-line bg-paper" role="group" aria-label={label}>
      <button type="button" className={`${box} inline-flex items-center justify-center rounded-l-md hover:bg-surface disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus className="size-4" aria-hidden />
      </button>
      <output className="min-w-10 text-center tabular-nums" aria-live="polite">{value}</output>
      <button type="button" className={`${box} inline-flex items-center justify-center rounded-r-md hover:bg-surface disabled:opacity-40`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
