import type { Product } from "@/lib/types";

export const SORTS = {
  popular: "Most popular",
  newest: "Newest",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
} as const;

export type Sort = keyof typeof SORTS;

export type ProductQuery = {
  q?: string;
  category?: string;
  min?: number; // tetri
  max?: number; // tetri
  inStock?: boolean;
  onSale?: boolean;
  sort?: Sort;
};

// Reads shop filters from URL search params. Unknown or malformed values are ignored, never trusted.
export function parseQuery(sp: Record<string, string | string[] | undefined>): ProductQuery {
  const one = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
  };
  const lari = (k: string) => {
    const n = Number(one(k));
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : undefined;
  };
  const sort = one("sort");
  return {
    q: one("q")?.slice(0, 80),
    category: one("category")?.replace(/[^a-z0-9-]/g, "") || undefined,
    min: lari("min"),
    max: lari("max"),
    inStock: one("stock") === "1",
    onSale: one("sale") === "1",
    sort: sort && sort in SORTS ? (sort as Sort) : "popular",
  };
}

export function queryProducts(list: Product[], query: ProductQuery): Product[] {
  const words = query.q?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
  const out = list.filter((p) => {
    if (query.category && p.category !== query.category) return false;
    if (query.min != null && p.price < query.min) return false;
    if (query.max != null && p.price > query.max) return false;
    if (query.inStock && p.stock <= 0) return false;
    if (query.onSale && !(p.compareAt && p.compareAt > p.price)) return false;
    if (words.length) {
      const hay = `${p.name} ${p.summary} ${p.category}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  const by: Record<Sort, (a: Product, b: Product) => number> = {
    popular: (a, b) => b.popularity - a.popularity,
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };
  return out.sort(by[query.sort ?? "popular"]);
}
