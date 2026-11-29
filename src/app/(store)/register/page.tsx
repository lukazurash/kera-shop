import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/store/auth-forms";
import { NotConnected } from "@/components/store/not-connected";
import { Container } from "@/components/ui/container";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { safeNext } from "@/lib/validation";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/register">["searchParams"] }) {
  return <RegisterForm next={safeNext((await searchParams).next)} />;
}

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <main id="main">
      <Container className="py-16 sm:py-24">
        <div className="mx-auto max-w-md">
          <h1 className="text-5xl">Create an account</h1>
          <p className="mt-3 text-muted">Track your orders and keep your delivery address for next time.</p>
          <div className="mt-10">
            {isSupabaseConfigured() ? (
              <Suspense fallback={<div className="h-96" />}>
                <Form searchParams={searchParams} />
              </Suspense>
            ) : (
              <NotConnected feature="Creating an account" />
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
