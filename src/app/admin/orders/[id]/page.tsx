import Link from "next/link";
import { notFound } from "next/navigation";
import { setPaymentStatus } from "@/app/actions/admin";
import { OrderStatusForm } from "@/components/admin/admin-forms";
import { OrderDetails, ORDER_SELECT, type OrderRow } from "@/components/store/order-details";
import { Button } from "@/components/ui/button";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata = { title: "Order" };

export default async function AdminOrder({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createSessionClient();
  const { data } = await supabase.from("orders").select(ORDER_SELECT).eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as OrderRow;

  return (
    <>
      <Link href="/admin/orders" className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">← Orders</Link>
      <h1 className="text-4xl">Order #{o.number}</h1>
      <p className="mt-2 text-muted">
        {o.email} · <a href={`tel:${o.phone.replace(/\s/g, "")}`} className="underline underline-offset-4">{o.phone}</a>
      </p>
      <div className="mt-8 flex flex-wrap items-end gap-8 rounded-lg border border-line bg-paper p-5">
        <OrderStatusForm id={o.id} status={o.status} />
        <form action={setPaymentStatus} className="flex items-end gap-3">
          <input type="hidden" name="id" value={o.id} />
          <input type="hidden" name="payment" value={o.payment_status === "paid" ? "unpaid" : "paid"} />
          <Button type="submit" variant="secondary">{o.payment_status === "paid" ? "Mark as not paid" : "Mark as paid"}</Button>
        </form>
      </div>
      <div className="mt-10"><OrderDetails order={o} /></div>
    </>
  );
}
