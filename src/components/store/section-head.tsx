import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function SectionHead({ id, title, lead, link }: { id: string; title: string; lead?: ReactNode; link?: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl">
        <h2 id={id} className="text-4xl sm:text-5xl">{title}</h2>
        {lead && <p className="mt-3 text-lg text-muted">{lead}</p>}
      </div>
      {link && (
        <Link href={link.href} className="group inline-flex min-h-11 items-center gap-2 font-medium">
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]">
            {link.label}
          </span>
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
