import Link from "next/link";
import { LayoutGrid, List, SearchX } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { SortSelect } from "@/components/store/sort-select";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getCategories, getProducts } from "@/lib/catalog";
import { parseQuery, SORTS } from "@/lib/catalog-query";
import { cn } from "@/lib/cn";

type SP = Record<string, string | string[] | undefined>;

// Builds a URL on `path` that keeps the current filters and changes `patch`.
function withParams(path: string, sp: SP, patch: Record<string, string | null>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    const val = Array.isArray(v) ? v[0] : v;
    if (val && k !== "category") p.set(k, val);
  }
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) p.delete(k);
    else p.set(k, v);
  }
  const qs = p.toString();
  return qs ? `${path}?${qs}` : path;
}

export async function ShopView({ category, searchParams }: { category?: string; searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const query = { ...parseQuery(sp), category };
  const [products, categories, newest] = await Promise.all([getProducts(query), getCategories(), getProducts({ sort: "newest" })]);
  const newIds = new Set(newest.slice(0, 6).map((p) => p.id));
  const current = categories.find((c) => c.slug === category);
  const path = category ? `/shop/${category}` : "/shop";
  const view = sp.view === "list" ? "list" : "grid";
  const hasFilters = Boolean(query.q || query.min != null || query.max != null || query.inStock || query.onSale);

  return (
    <main id="main">
      <Container className="pb-24 pt-12">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/" className="hover:text-ink">Home</Link> /</li>
            <li>{current ? <><Link href="/shop" className="hover:text-ink">Shop</Link> /</> : <span aria-current="page">Shop</span>}</li>
            {current && <li aria-current="page">{current.name}</li>}
          </ol>
        </nav>
        <h1 className="mt-4 text-5xl sm:text-6xl">{query.q ? `Results for “${query.q}”` : current?.name ?? "All products"}</h1>
        {current && !query.q && <p className="mt-3 max-w-xl text-lg text-muted">{current.description}</p>}

        <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
          <aside aria-label="Filters">
            <h2 className="font-sans text-sm font-medium uppercase tracking-[0.14em]">Category</h2>
            <ul className="mt-2 max-lg:flex max-lg:flex-wrap max-lg:gap-2">
              {[{ slug: "", name: "All products" }, ...categories].map((c) => {
                const active = (c.slug || undefined) === category;
                return (
                  <li key={c.slug || "all"}>
                    <Link
                      href={withParams(c.slug ? `/shop/${c.slug}` : "/shop", sp, {})}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex min-h-11 items-center transition-colors max-lg:rounded-md max-lg:border max-lg:px-4",
                        active ? "font-medium text-ink max-lg:border-ink" : "text-muted hover:text-ink max-lg:border-line",
                      )}
                    >
                      {c.name}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <form action={path} className="mt-8 space-y-6 border-t border-line pt-6">
              {query.q && <input type="hidden" name="q" value={query.q} />}
              {query.sort && <input type="hidden" name="sort" value={query.sort} />}
              {view === "list" && <input type="hidden" name="view" value="list" />}
              <fieldset>
                <legend className="font-sans text-sm font-medium uppercase tracking-[0.14em]">Price, ₾</legend>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <label className="text-sm text-muted">
                    From
                    <input name="min" type="number" min={0} inputMode="numeric" defaultValue={query.min != null ? query.min / 100 : ""} className="mt-1 min-h-11 w-full rounded-md border border-line bg-paper px-3 text-ink focus:border-ink focus:outline-none" />
                  </label>
                  <label className="text-sm text-muted">
                    To
                    <input name="max" type="number" min={0} inputMode="numeric" defaultValue={query.max != null ? query.max / 100 : ""} className="mt-1 min-h-11 w-full rounded-md border border-line bg-paper px-3 text-ink focus:border-ink focus:outline-none" />
                  </label>
                </div>
              </fieldset>
              <fieldset>
                <legend className="font-sans text-sm font-medium uppercase tracking-[0.14em]">Availability</legend>
                <label className="mt-2 flex min-h-11 items-center gap-3">
                  <input type="checkbox" name="stock" value="1" defaultChecked={query.inStock} className="size-5 accent-ink" />
                  In stock only
                </label>
                <label className="flex min-h-11 items-center gap-3">
                  <input type="checkbox" name="sale" value="1" defaultChecked={query.onSale} className="size-5 accent-ink" />
                  On sale
                </label>
              </fieldset>
              <div className="flex flex-wrap gap-3">
                <Button type="submit" size="sm">Apply filters</Button>
                {hasFilters && <ButtonLink href={path} variant="ghost" size="sm">Clear all</ButtonLink>}
              </div>
            </form>
          </aside>

          <section aria-label="Products">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <p className="text-muted" role="status">{products.length} {products.length === 1 ? "product" : "products"}</p>
              <div className="flex items-center gap-3">
                <SortSelect value={query.sort ?? "popular"} options={SORTS} />
                <div className="flex rounded-md border border-line" role="group" aria-label="Layout">
                  <Link href={withParams(path, sp, { view: null })} aria-label="Grid view" aria-current={view === "grid" ? "true" : undefined} className={cn("inline-flex size-11 items-center justify-center rounded-l-md", view === "grid" ? "bg-ink text-bg" : "hover:bg-surface")}>
                    <LayoutGrid className="size-4" aria-hidden />
                  </Link>
                  <Link href={withParams(path, sp, { view: "list" })} aria-label="List view" aria-current={view === "list" ? "true" : undefined} className={cn("inline-flex size-11 items-center justify-center rounded-r-md", view === "list" ? "bg-ink text-bg" : "hover:bg-surface")}>
                    <List className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            </div>

            {products.length === 0 ? (
              <div className="flex flex-col items-start gap-4 py-20">
                <SearchX className="size-8 text-muted" strokeWidth={1.5} aria-hidden />
                <h2 className="text-3xl">Nothing matches these filters</h2>
                <p className="max-w-md text-muted">Try a wider price range, another category or a shorter search word.</p>
                <ButtonLink href="/shop" variant="secondary">See all products</ButtonLink>
              </div>
            ) : view === "list" ? (
              <div className="mt-8 space-y-8">
                {products.map((p) => <ProductCard key={p.id} product={p} layout="list" isNew={newIds.has(p.id)} />)}
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
                {products.map((p) => <ProductCard key={p.id} product={p} isNew={newIds.has(p.id)} sizes="(min-width: 768px) 28vw, 50vw" />)}
              </div>
            )}
          </section>
        </div>
      </Container>
    </main>
  );
}

export function ShopFallback() {
  return (
    <main id="main">
      <Container className="pb-24 pt-12">
        <div className="h-4 w-40 animate-pulse rounded bg-surface" />
        <div className="mt-6 h-14 w-72 animate-pulse rounded bg-surface" />
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:ml-[280px]">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-md bg-surface" />)}
        </div>
      </Container>
    </main>
  );
}
