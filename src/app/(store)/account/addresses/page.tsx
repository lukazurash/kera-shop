import type { Metadata } from "next";
import { deleteAddress, setDefaultAddress } from "@/app/actions/account";
import { AddressForm } from "@/components/store/account-forms";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth";
import { cityName } from "@/lib/orders";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your addresses", robots: { index: false } };

export default async function AddressesPage() {
  await requireUser("/account/addresses");
  const supabase = await createSessionClient();
  const { data: addresses } = await supabase.from("addresses").select("*").order("created_at");

  return (
    <section aria-labelledby="addr-h">
      <h2 id="addr-h" className="text-3xl">Delivery addresses</h2>
      {addresses && addresses.length > 0 ? (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="rounded-lg border border-line bg-paper p-5">
              <div className="flex items-center gap-2">
                <h3 className="font-sans font-medium">{a.label}</h3>
                {a.is_default && <Badge tone="success">Default</Badge>}
              </div>
              <address className="mt-2 not-italic leading-relaxed text-muted">
                {a.full_name}, {a.phone}<br />
                {a.street} {a.building}{a.apartment ? `, ${a.apartment}` : ""}<br />
                {[a.district, cityName(a.city)].filter(Boolean).join(", ")}
              </address>
              <div className="mt-4 flex gap-2">
                {!a.is_default && (
                  <form action={setDefaultAddress}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className="inline-flex min-h-11 items-center rounded-md px-3 hover:bg-surface">Make default</button>
                  </form>
                )}
                <form action={deleteAddress}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className="inline-flex min-h-11 items-center rounded-md px-3 text-danger hover:bg-surface">Delete<span className="sr-only"> {a.label}</span></button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-muted">No saved addresses yet. Add one below, or save it when you check out.</p>
      )}
      <h3 className="mt-12 text-2xl">Add an address</h3>
      <div className="mt-6"><AddressForm /></div>
    </section>
  );
}
