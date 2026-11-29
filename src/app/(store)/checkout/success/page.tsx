import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetails, ORDER_SELECT, type OrderRow } from "@/components/store/order-details";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { isSupabaseConfigured } from "@/lib/supabase/config";


// Signed-in, per-visitor page: render on request instead of prerendering a shell.
export const instant = false;

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

async function Confirmation({ searchParams }: { searchParams: PageProps<"/checkout/success">["searchParams"] }) {
  const id = (await searchParams).order;
  if (!isSupabaseConfigured() || typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  // The order id is a random UUID only the buyer receives, so it works as the link to this page.
  const { createServiceClient } = await import("@/lib/supabase/admin");
  const { data: order } = await createServiceClient().from("orders").select(ORDER_SELECT).eq("id", id).maybeSingle();
  if (!order) notFound();
  const o = order as OrderRow;
  return (
    <>
      <CheckCircle2 className="size-10 text-success" strokeWidth={1.5} aria-hidden />
      <h1 className="mt-4 text-5xl sm:text-6xl">Thank you, order #{o.number} is placed</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        We will call {o.phone} to arrange a delivery time. You pay the courier in cash when it arrives. Bookmark this page to check the order later.
      </p>
      <div className="mt-12"><OrderDetails order={o} /></div>
      <div className="mt-12 flex flex-wrap gap-3">
        <ButtonLink href="/shop">Continue shopping</ButtonLink>
        <ButtonLink href="/account/orders" variant="secondary">Your orders</ButtonLink>
      </div>
    </>
  );
}

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <main id="main">
      <Container className="pb-24 pt-12">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-md bg-surface" />}>
          <Confirmation searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}
