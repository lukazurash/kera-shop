import Link from "next/link";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";

// The Kera mark: three stacked bars, like boards on a shelf.
export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn("group inline-flex min-h-11 items-center gap-2.5", className)} aria-label={`${site.name}, home`}>
      <svg width="22" height="20" viewBox="0 0 22 20" aria-hidden className={inverted ? "text-inv-ink" : "text-ink"}>
        <rect x="0" y="0" width="22" height="4" rx="1" fill="currentColor" />
        <rect x="3" y="8" width="16" height="4" rx="1" className="fill-accent" />
        <rect x="6" y="16" width="10" height="4" rx="1" fill="currentColor" />
      </svg>
      <span className="font-display text-[1.65rem] leading-none tracking-[-0.03em]">{site.name}</span>
    </Link>
  );
}
