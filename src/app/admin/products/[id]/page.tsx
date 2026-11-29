import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteImage, deleteProduct } from "@/app/actions/admin";
import { ConfirmButton, ImageUpload, ProductForm } from "@/components/admin/admin-forms";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata = { title: "Edit product" };

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createSessionClient();
  const [{ data: p }, { data: categories }, { data: images }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id, name").order("sort"),
    supabase.from("product_images").select("id, url, alt, position").eq("product_id", id).order("position"),
  ]);
  if (!p) notFound();
  const lari = (n: number | null) => (n == null ? "" : String(n / 100));

  return (
    <>
      <Link href="/admin/products" className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">← Products</Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">{p.name}</h1>
        {p.active && <Link href={`/product/${p.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4">View in the shop</Link>}
      </div>

      <section aria-labelledby="photos-h" className="mt-8">
        <h2 id="photos-h" className="text-2xl">Photographs</h2>
        <ul className="mt-4 flex flex-wrap gap-4">
          {(images ?? []).map((img, i) => (
            <li key={img.id} className="w-32">
              <Image src={img.url} alt={img.alt} width={256} height={320} sizes="128px" className="aspect-[4/5] w-full rounded-md object-cover" />
              <p className="mt-1 text-xs text-muted">{i === 0 ? "Main photograph" : `Photograph ${i + 1}`}</p>
              <form action={deleteImage}>
                <input type="hidden" name="id" value={img.id} />
                <input type="hidden" name="productId" value={p.id} />
                <ConfirmButton message="Delete this photograph?" className="min-h-11 text-sm text-danger hover:underline">Delete photo</ConfirmButton>
              </form>
            </li>
          ))}
          {(images ?? []).length === 0 && <li className="text-muted">No photographs yet. The shop shows a grey placeholder.</li>}
        </ul>
        <div className="mt-4"><ImageUpload productId={p.id} /></div>
      </section>

      <section aria-labelledby="details-h" className="mt-12">
        <h2 id="details-h" className="text-2xl">Details</h2>
        <div className="mt-6">
          <ProductForm
            categories={categories ?? []}
            values={{
              id: p.id, name: p.name, slug: p.slug, categoryId: p.category_id, price: lari(p.price), compareAt: lari(p.compare_at),
              summary: p.summary, description: p.description, stock: String(p.stock),
              colors: (p.colors as { name: string; hex: string }[]).map((c) => `${c.name} ${c.hex}`).join("\n"),
              sizes: (p.sizes as string[]).join(", "),
              specs: Object.entries(p.specs as Record<string, string>).map(([k, v]) => `${k}: ${v}`).join("\n"),
              active: p.active,
            }}
          />
        </div>
      </section>

      <section aria-labelledby="danger-h" className="mt-16 border-t border-line pt-8">
        <h2 id="danger-h" className="text-2xl">Delete product</h2>
        <p className="mt-2 text-muted">Past orders keep their line items. To stop selling it for now, untick “Show in the shop” instead.</p>
        <form action={deleteProduct} className="mt-4">
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message={`Delete ${p.name} and its photographs? This cannot be undone.`} className="inline-flex min-h-11 items-center rounded-md border border-danger px-5 text-danger hover:bg-danger hover:text-white">
            Delete product
          </ConfirmButton>
        </form>
      </section>
    </>
  );
}
