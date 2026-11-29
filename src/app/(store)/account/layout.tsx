import Link from "next/link";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/dynamic-marker";
import { signOut } from "@/app/actions/auth";
import { NotConnected } from "@/components/store/not-connected";
import { Container } from "@/components/ui/container";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const nav = [
  { href: "/account", label: "Your details" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/wishlist", label: "Wishlist" },
];


// Signed-in, per-visitor page: render on request instead of prerendering a shell.
export const instant = false;

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <main id="main">
      <Container className="pb-24 pt-12">
        <h1 className="text-5xl sm:text-6xl">Your account</h1>
        {!isSupabaseConfigured() ? (
          <div className="mt-10"><NotConnected feature="Your account" /></div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr]">
            <nav aria-label="Account">
              <ul className="max-lg:flex max-lg:flex-wrap max-lg:gap-2">
                {nav.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-11 items-center text-muted hover:text-ink max-lg:rounded-md max-lg:border max-lg:border-line max-lg:px-4">{l.label}</Link>
                  </li>
                ))}
                <li>
                  <form action={signOut}>
                    <button type="submit" className="inline-flex min-h-11 items-center text-muted hover:text-ink max-lg:rounded-md max-lg:border max-lg:border-line max-lg:px-4">Sign out</button>
                  </form>
                </li>
              </ul>
            </nav>
            <Suspense fallback={<div className="h-64 animate-pulse rounded-md bg-surface" />}>{children}</Suspense>
          </div>
        )}
      <DynamicMarker />
      </Container>
    </main>
  );
}
