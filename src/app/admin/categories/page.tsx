import { CategoryForm, DeleteCategory } from "@/components/admin/admin-forms";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata = { title: "Categories" };

export default async function AdminCategories() {
  const supabase = await createSessionClient();
  const { data: categories } = await supabase.from("categories").select("id, slug, name, description, image_url, sort, products(count)").order("sort");
  return (
    <>
      <h1 className="text-4xl">Categories</h1>
      <section aria-labelledby="add-h" className="mt-8 max-w-3xl rounded-lg border border-line bg-paper p-6">
        <h2 id="add-h" className="text-2xl">Add a category</h2>
        <div className="mt-4"><CategoryForm /></div>
      </section>
      <ul className="mt-10 max-w-3xl space-y-4">
        {(categories ?? []).map((c) => (
          <li key={c.id}>
            <details className="group rounded-lg border border-line p-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4">
                <span className="font-medium">{c.name}</span>
                <span className="text-sm text-muted">/shop/{c.slug} · {(c.products as { count: number }[])[0]?.count ?? 0} products · Edit</span>
              </summary>
              <div className="mt-5 space-y-4 border-t border-line pt-5">
                <CategoryForm values={{ id: c.id, name: c.name, slug: c.slug, description: c.description, imageUrl: c.image_url, sort: c.sort }} />
                <DeleteCategory id={c.id} name={c.name} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
