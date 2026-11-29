import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { cityName, formatDate, ORDER_STATUSES, PAYMENT_LABEL, STATUS_LABEL, type OrderStatus } from "@/lib/orders";
import { createSessionClient } from "@/lib/supabase/server";
import { cn } from "@/lib/cn";

export const metadata = { title: "Orders" };

export default async function AdminOrders({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const status = ORDER_STATUSES.find((s) => s === sp.status);
  const supabase = await createSessionClient();
  let q = supabase.from("orders").select("id, number, full_name, phone, city, status, payment_method, payment_status, total, created_at").order("created_at", { ascending: false }).limit(200);
  if (status) q = q.eq("status", status);
  const { data: orders, error } = await q;
  if (error) throw new Error(error.message);

  return (
    <>
      <h1 className="text-4xl">Orders</h1>
      <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? `/admin/orders?status=${s}` : "/admin/orders"}
            aria-current={s === status ? "page" : undefined}
            className={cn("inline-flex min-h-11 items-center rounded-md border px-4", s === status ? "border-ink bg-ink text-bg" : "border-line hover:border-ink")}
          >
            {s ? STATUS_LABEL[s] : "All"}
          </Link>
        ))}
      </nav>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[820px] text-left">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              <th className="py-3 pr-4 font-medium">Order</th>
              <th className="pr-4 font-medium">Customer</th>
              <th className="pr-4 font-medium">City</th>
              <th className="pr-4 font-medium">Payment</th>
              <th className="pr-4 font-medium">Status</th>
              <th className="text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.length === 0 && <tr><td colSpan={6} className="py-6 text-muted">No orders here yet.</td></tr>}
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="py-3 pr-4">
                  <Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">#{o.number}</Link>
                  <p className="text-sm text-muted">{formatDate(o.created_at)}</p>
                </td>
                <td className="pr-4">{o.full_name}<p className="text-sm text-muted">{o.phone}</p></td>
                <td className="pr-4">{cityName(o.city)}</td>
                <td className="pr-4 text-sm">{PAYMENT_LABEL[o.payment_method]}<p className="text-muted">{o.payment_status === "paid" ? "Paid" : o.payment_status === "refunded" ? "Refunded" : "Not paid"}</p></td>
                <td className="pr-4"><Badge tone={o.status === "cancelled" ? "outline" : o.status === "delivered" ? "success" : o.status === "pending" ? "accent" : "neutral"}>{STATUS_LABEL[o.status as OrderStatus]}</Badge></td>
                <td className="text-right tabular-nums">{formatPrice(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
