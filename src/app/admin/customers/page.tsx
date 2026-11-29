import { formatPrice } from "@/lib/format";
import { formatDate } from "@/lib/orders";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata = { title: "Customers" };

export default async function AdminCustomers() {
  const supabase = await createSessionClient();
  const [{ data: profiles }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("id, email, full_name, phone, role, created_at").order("created_at", { ascending: false }).limit(500),
    supabase.from("orders").select("user_id, total, status").neq("status", "cancelled"),
  ]);
  const stats = new Map<string, { count: number; spent: number }>();
  for (const o of orders ?? []) {
    if (!o.user_id) continue;
    const s = stats.get(o.user_id) ?? { count: 0, spent: 0 };
    stats.set(o.user_id, { count: s.count + 1, spent: s.spent + o.total });
  }
  const guestOrders = (orders ?? []).filter((o) => !o.user_id).length;

  return (
    <>
      <h1 className="text-4xl">Customers</h1>
      <p className="mt-2 text-muted">{profiles?.length ?? 0} accounts. {guestOrders} orders were placed without an account; their details are on each order.</p>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              <th className="py-3 pr-4 font-medium">Name</th>
              <th className="pr-4 font-medium">Email</th>
              <th className="pr-4 font-medium">Phone</th>
              <th className="pr-4 font-medium">Joined</th>
              <th className="pr-4 text-right font-medium">Orders</th>
              <th className="text-right font-medium">Spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {(profiles ?? []).map((p) => {
              const s = stats.get(p.id);
              return (
                <tr key={p.id}>
                  <td className="py-3 pr-4">{p.full_name || "—"}{p.role === "admin" && <span className="ml-2 text-xs uppercase tracking-wider text-accent-strong">admin</span>}</td>
                  <td className="pr-4"><a href={`mailto:${p.email}`} className="hover:underline">{p.email}</a></td>
                  <td className="pr-4">{p.phone || "—"}</td>
                  <td className="pr-4 text-muted">{formatDate(p.created_at)}</td>
                  <td className="pr-4 text-right tabular-nums">{s?.count ?? 0}</td>
                  <td className="text-right tabular-nums">{formatPrice(s?.spent ?? 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
