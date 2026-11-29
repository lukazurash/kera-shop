import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/dynamic-marker";
import { Logo } from "@/components/store/logo";
import { NotConnected } from "@/components/store/not-connected";
import { requireAdmin } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";


// Signed-in, per-visitor page: render on request instead of prerendering a shell.
export const instant = false;

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Kera admin" }, robots: { index: false, follow: false } };

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/discounts", label: "Discounts" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/messages", label: "Messages" },
];

async function Gate({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <p className="mb-6 text-sm text-muted">Signed in as {admin.email}</p>
      {children}
    </>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[240px_1fr]">
      <aside className="border-line bg-paper px-5 py-6 lg:border-r">
        <Logo />
        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted">Admin</p>
        <nav aria-label="Admin" className="mt-8">
          <ul className="max-lg:flex max-lg:flex-wrap max-lg:gap-x-4">
            {nav.map((l) => (
              <li key={l.href}><Link href={l.href} className="flex min-h-11 items-center text-muted hover:text-ink">{l.label}</Link></li>
            ))}
            <li><Link href="/" className="flex min-h-11 items-center text-muted hover:text-ink">View the shop ↗</Link></li>
          </ul>
        </nav>
      </aside>
      <main id="main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-12">
        {isSupabaseConfigured() ? (
          <Suspense fallback={<div className="h-64 animate-pulse rounded-md bg-surface" />}>
            <Gate>{children}</Gate>
          </Suspense>
        ) : (
          <NotConnected feature="The admin dashboard" />
        )}
      <DynamicMarker />
      </main>
    </div>
  );
}
