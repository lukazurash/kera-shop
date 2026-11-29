import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { daysAgoIso, formatDate, STATUS_LABEL, type OrderStatus } from "@/lib/orders";
import { createSessionClient } from "@/lib/supabase/server";

export default async function AdminDashboard() {
  const supabase = await createSessionClient();
  const since = daysAgoIso(30);
  const [products, lowStock, pending, recent, month] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id, name, stock").lte("stock", 5).order("stock").limit(8),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("orders").select("id, number, full_name, status, total, created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("orders").select("total").neq("status", "cancelled").gte("created_at", since),
  ]);
  const revenue = (month.data ?? []).reduce((n, o) => n + o.total, 0);
  const stats = [
    { label: "New orders to confirm", value: String(pending.count ?? 0), href: "/admin/orders?status=pending" },
    { label: "Sales, last 30 days", value: formatPrice(revenue), href: "/admin/orders" },
    { label: "Orders, last 30 days", value: String(month.data?.length ?? 0), href: "/admin/orders" },
    { label: "Products", value: String(products.count ?? 0), href: "/admin/products" },
  ];
  return (
    <>
      <h1 className="text-4xl">Dashboard</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label} className="relative rounded-lg border border-line bg-paper p-5 transition-transform hover:-translate-y-0.5">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-2 font-display text-4xl tabular-nums"><Link href={s.href} className="after:absolute after:inset-0">{s.value}</Link></p>
          </li>
        ))}
      </ul>
      <div className="mt-12 grid gap-10 xl:grid-cols-[2fr_1fr]">
        <section aria-labelledby="recent-h">
          <h2 id="recent-h" className="text-2xl">Latest orders</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {(recent.data ?? []).length === 0 && <li className="py-4 text-muted">No orders yet.</li>}
            {(recent.data ?? []).map((o) => (
              <li key={o.id} className="relative flex flex-wrap items-center justify-between gap-3 py-4">
                <Link href={`/admin/orders/${o.id}`} className="font-medium after:absolute after:inset-0 hover:underline">#{o.number} · {o.full_name}</Link>
                <span className="flex items-center gap-3 text-sm">
                  <span className="text-muted">{formatDate(o.created_at)}</span>
                  <Badge>{STATUS_LABEL[o.status as OrderStatus]}</Badge>
                  <span className="tabular-nums">{formatPrice(o.total)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="low-h">
          <h2 id="low-h" className="text-2xl">Low stock</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {(lowStock.data ?? []).length === 0 && <li className="py-4 text-muted">Everything has more than 5 in stock.</li>}
            {(lowStock.data ?? []).map((p) => (
              <li key={p.id} className="flex justify-between py-3">
                <Link href={`/admin/products/${p.id}`} className="hover:underline">{p.name}</Link>
                <span className={p.stock === 0 ? "text-danger" : "text-accent-strong"}>{p.stock} left</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
