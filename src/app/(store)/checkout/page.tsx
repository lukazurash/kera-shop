import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/store/checkout-form";
import { Container } from "@/components/ui/container";
import { getCurrentUser } from "@/lib/auth";
import { paymentMethods } from "@/lib/payments";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

async function Checkout() {
  const enabled = isSupabaseConfigured();
  const user = await getCurrentUser();
  let defaults: Record<string, string> = {};
  if (user) {
    const { createSessionClient } = await import("@/lib/supabase/server");
    const supabase = await createSessionClient();
    const { data: a } = await supabase.from("addresses").select("*").order("is_default", { ascending: false }).limit(1).maybeSingle();
    defaults = {
      email: user.email, fullName: a?.full_name ?? user.fullName, phone: a?.phone ?? user.phone, city: a?.city ?? "",
      district: a?.district ?? "", street: a?.street ?? "", building: a?.building ?? "", apartment: a?.apartment ?? "", notes: a?.notes ?? "",
    };
  }
  return <CheckoutForm methods={paymentMethods()} defaults={defaults} signedIn={Boolean(user)} enabled={enabled} />;
}

export default function CheckoutPage() {
  return (
    <main id="main">
      <Container className="pb-24 pt-12">
        <h1 className="text-5xl sm:text-6xl">Checkout</h1>
        <Suspense fallback={<div className="mt-10 h-[600px] animate-pulse rounded-md bg-surface" />}>
          <Checkout />
        </Suspense>
      </Container>
    </main>
  );
}
