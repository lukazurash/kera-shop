import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderDetails, ORDER_SELECT, type OrderRow } from "@/components/store/order-details";
import { requireUser } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

export default async function OrderPage({ params }: PageProps<"/account/orders/[id]">) {
  const { id } = await params;
  await requireUser(`/account/orders/${id}`);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createSessionClient();
  // RLS returns the order only to its owner (or an admin).
  const { data: order } = await supabase.from("orders").select(ORDER_SELECT).eq("id", id).maybeSingle();
  if (!order) notFound();
  return (
    <section aria-labelledby="order-h">
      <Link href="/account/orders" className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">← All orders</Link>
      <h2 id="order-h" className="text-3xl">Order #{(order as OrderRow).number}</h2>
      <div className="mt-6"><OrderDetails order={order as OrderRow} /></div>
    </section>
  );
}
