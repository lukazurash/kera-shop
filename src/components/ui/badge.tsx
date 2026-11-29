import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "accent" | "success" | "outline";

const tones: Record<Tone, string> = {
  neutral: "bg-surface text-ink",
  accent: "bg-accent text-accent-ink",
  success: "bg-success/10 text-success",
  outline: "border border-line text-muted",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium tracking-wide", tones[tone], className)}>{children}</span>;
}
