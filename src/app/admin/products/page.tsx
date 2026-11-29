import Image from "next/image";
import Link from "next/link";
import { updateStock } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata = { title: "Products" };

export default async function AdminProducts() {
  const supabase = await createSessionClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, slug, price, compare_at, stock, active, categories(name), product_images(url, position)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Products</h1>
        <ButtonLink href="/admin/products/new">Add a product</ButtonLink>
      </div>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              <th className="py-3 pr-4 font-medium">Product</th>
              <th className="pr-4 font-medium">Category</th>
              <th className="pr-4 font-medium">Price</th>
              <th className="pr-4 font-medium">Stock</th>
              <th className="font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => {
              const img = [...(p.product_images as { url: string; position: number }[])].sort((a, b) => a.position - b.position)[0]?.url;
              return (
                <tr key={p.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <Image src={img ?? "/placeholder-product.svg"} alt="" width={48} height={60} sizes="48px" className="aspect-[4/5] w-12 rounded object-cover" />
                      <Link href={`/admin/products/${p.id}`} className="font-medium hover:underline">{p.name}</Link>
                    </div>
                  </td>
                  <td className="pr-4 text-muted">{(p.categories as unknown as { name: string } | null)?.name}</td>
                  <td className="pr-4 tabular-nums">
                    {formatPrice(p.price)}
                    {p.compare_at ? <s className="ml-2 text-sm text-muted">{formatPrice(p.compare_at)}</s> : null}
                  </td>
                  <td className="pr-4">
                    <form action={updateStock} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={p.id} />
                      <label className="sr-only" htmlFor={`stock-${p.id}`}>Stock of {p.name}</label>
                      <input id={`stock-${p.id}`} name="stock" type="number" min={0} defaultValue={p.stock} className={`min-h-11 w-20 rounded-md border bg-paper px-2 tabular-nums ${p.stock <= 5 ? "border-accent" : "border-line"}`} />
                      <button className="min-h-11 rounded-md px-3 text-sm hover:bg-surface">Save</button>
                    </form>
                  </td>
                  <td>{p.active ? <Badge tone="success">In the shop</Badge> : <Badge tone="outline">Hidden</Badge>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
