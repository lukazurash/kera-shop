import Link from "next/link";
import { ProductForm } from "@/components/admin/admin-forms";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata = { title: "New product" };

export default async function NewProduct() {
  const supabase = await createSessionClient();
  const { data: categories } = await supabase.from("categories").select("id, name").order("sort");
  return (
    <>
      <Link href="/admin/products" className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">← Products</Link>
      <h1 className="text-4xl">New product</h1>
      <p className="mt-2 text-muted">Save the product first, then add its photographs.</p>
      <div className="mt-8">
        <ProductForm
          categories={categories ?? []}
          values={{ id: "", name: "", slug: "", categoryId: "", price: "", compareAt: "", summary: "", description: "", stock: "0", colors: "", sizes: "", specs: "", active: false }}
        />
      </div>
    </>
  );
}
