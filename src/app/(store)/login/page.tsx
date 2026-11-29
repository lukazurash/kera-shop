import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/store/auth-forms";
import { NotConnected } from "@/components/store/not-connected";
import { Container } from "@/components/ui/container";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { safeNext } from "@/lib/validation";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const sp = await searchParams;
  return (
    <>
      {sp.error === "link" && <p role="alert" className="mb-6 text-sm text-danger">That confirmation link has expired or was already used. Sign in, or create the account again.</p>}
      <LoginForm next={safeNext(sp.next)} />
    </>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main id="main">
      <Container className="py-16 sm:py-24">
        <div className="mx-auto max-w-md">
          <h1 className="text-5xl">Sign in</h1>
          <p className="mt-3 text-muted">See your orders, saved addresses and wishlist on any device.</p>
          <div className="mt-10">
            {isSupabaseConfigured() ? (
              <Suspense fallback={<div className="h-80" />}>
                <Form searchParams={searchParams} />
              </Suspense>
            ) : (
              <NotConnected feature="Signing in" />
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
