"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { secondaryNav } from "./nav-links";

export function MobileMenu({ categories }: { categories: { slug: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-md hover:bg-surface lg:hidden"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        <Menu className="size-5" strokeWidth={1.6} aria-hidden />
      </button>
      <dialog
        id="mobile-menu"
        ref={dialog}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-bg p-0 text-ink backdrop:bg-ink/30"
      >
        <div className="flex h-full flex-col overflow-y-auto px-4 pb-10 sm:px-6">
          <div className="flex h-16 items-center justify-between">
            <span className="font-display text-2xl">Menu</span>
            <button type="button" className="inline-flex size-11 items-center justify-center rounded-md hover:bg-surface" aria-label="Close menu" onClick={() => setOpen(false)}>
              <X className="size-5" strokeWidth={1.6} aria-hidden />
            </button>
          </div>
          <form action="/shop" role="search" className="relative mt-2">
            <label htmlFor="mobile-search" className="sr-only">Search products</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input id="mobile-search" name="q" type="search" placeholder="Search products" className="min-h-12 w-full rounded-md border border-line bg-paper pl-11 pr-4 focus:border-ink focus:outline-none" />
          </form>
          <nav aria-label="Mobile" className="mt-8">
            <ul className="divide-y divide-line border-y border-line">
              {[{ href: "/shop", label: "Shop all" }, ...categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name }))].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center font-display text-2xl">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-8 grid grid-cols-2 gap-x-4">
              {[...secondaryNav, { href: "/account", label: "Account" }, { href: "/wishlist", label: "Wishlist" }].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-muted hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
