import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { formatDate, STATUS_LABEL, type OrderStatus } from "@/lib/orders";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your orders", robots: { index: false } };

export default async function OrdersPage() {
  await requireUser("/account/orders");
  const supabase = await createSessionClient();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, number, status, total, created_at, order_items(qty)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("Could not load your orders.");

  return (
    <section aria-labelledby="orders-h">
      <h2 id="orders-h" className="text-3xl">Orders</h2>
      {orders.length === 0 ? (
        <div className="mt-6 flex flex-col items-start gap-4">
          <p className="text-muted">You have not placed an order yet.</p>
          <ButtonLink href="/shop" variant="secondary">Start shopping</ButtonLink>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {orders.map((o) => (
            <li key={o.id} className="relative flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <h3 className="font-sans font-medium">
                  <Link href={`/account/orders/${o.id}`} className="after:absolute after:inset-0 hover:underline hover:underline-offset-4">Order #{o.number}</Link>
                </h3>
                <p className="text-sm text-muted">{formatDate(o.created_at)} · {o.order_items.reduce((n: number, i: { qty: number }) => n + i.qty, 0)} items</p>
              </div>
              <div className="flex items-center gap-4">
                <Badge tone={o.status === "cancelled" ? "outline" : o.status === "delivered" ? "success" : "neutral"}>{STATUS_LABEL[o.status as OrderStatus]}</Badge>
                <span className="font-medium tabular-nums">{formatPrice(o.total)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
