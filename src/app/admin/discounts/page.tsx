import { deleteDiscount, toggleDiscount } from "@/app/actions/admin";
import { ConfirmButton, DiscountForm } from "@/components/admin/admin-forms";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { formatDate } from "@/lib/orders";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata = { title: "Discounts" };

export default async function AdminDiscounts() {
  const supabase = await createSessionClient();
  const { data: discounts } = await supabase.from("discounts").select("*").order("created_at", { ascending: false });
  return (
    <>
      <h1 className="text-4xl">Discount codes</h1>
      <section aria-labelledby="new-h" className="mt-8 max-w-3xl rounded-lg border border-line bg-paper p-6">
        <h2 id="new-h" className="text-2xl">New code</h2>
        <div className="mt-4"><DiscountForm /></div>
      </section>
      <ul className="mt-10 max-w-3xl divide-y divide-line border-y border-line">
        {(discounts ?? []).length === 0 && <li className="py-5 text-muted">No codes yet.</li>}
        {(discounts ?? []).map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div>
              <p className="font-medium">
                {d.code} <Badge tone={d.active ? "success" : "outline"}>{d.active ? "Active" : "Off"}</Badge>
              </p>
              <p className="text-sm text-muted">
                {d.kind === "percent" ? `${d.value}% off` : `${formatPrice(d.value)} off`}
                {d.min_subtotal > 0 && ` · orders from ${formatPrice(d.min_subtotal)}`}
                {` · used ${d.used_count}${d.max_uses ? ` of ${d.max_uses}` : ""}`}
                {d.ends_at && ` · until ${formatDate(d.ends_at)}`}
              </p>
            </div>
            <div className="flex gap-2">
              <form action={toggleDiscount}>
                <input type="hidden" name="id" value={d.id} />
                <input type="hidden" name="active" value={String(!d.active)} />
                <button className="min-h-11 rounded-md px-3 hover:bg-surface">{d.active ? "Turn off" : "Turn on"}</button>
              </form>
              <form action={deleteDiscount}>
                <input type="hidden" name="id" value={d.id} />
                <ConfirmButton message={`Delete the code ${d.code}?`} className="min-h-11 rounded-md px-3 text-danger hover:bg-surface">Delete</ConfirmButton>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
