import { cacheLife, cacheTag } from "next/cache";
import { categories as demoCategories, demoReviews, products as demoProducts } from "@/data/demo-catalog";
import { queryProducts, type ProductQuery } from "@/lib/catalog-query";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Category, Product, ProductColor, Review } from "@/lib/types";

// The one place pages read catalog data from. With Supabase keys set it reads the database
// (cached, refreshed when an admin edits something); without them it serves the demo catalog.

export const CATALOG_TAG = "catalog";
export const REVIEWS_TAG = "reviews";

type ProductRow = {
  id: string; slug: string; name: string; price: number; compare_at: number | null; summary: string; description: string;
  colors: ProductColor[]; sizes: string[]; specs: Record<string, string>; stock: number; popularity: number; created_at: string;
  categories: { slug: string } | null;
  product_images: { url: string; alt: string; position: number }[];
};

const PLACEHOLDER_IMAGE = { url: "/placeholder-product.svg", alt: "" };

function toProduct(r: ProductRow): Product {
  const images = [...r.product_images].sort((a, b) => a.position - b.position).map(({ url, alt }) => ({ url, alt }));
  return {
    id: r.id, slug: r.slug, name: r.name, category: r.categories?.slug ?? "", price: r.price, compareAt: r.compare_at,
    summary: r.summary, description: r.description, images: images.length ? images : [PLACEHOLDER_IMAGE],
    colors: r.colors ?? [], sizes: r.sizes ?? [], specs: r.specs ?? {}, stock: r.stock, popularity: r.popularity,
    rating: null, reviewCount: 0, createdAt: r.created_at.slice(0, 10),
  };
}

async function loadCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");
  if (!isSupabaseConfigured()) return demoCategories;
  const { createAnonClient } = await import("@/lib/supabase/anon");
  const { data, error } = await createAnonClient().from("categories").select("slug, name, description, image_url").order("sort");
  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return data.map((c) => ({ slug: c.slug, name: c.name, description: c.description, image: c.image_url || PLACEHOLDER_IMAGE.url }));
}

// shortcut: loads every active product and filters in memory; fine for a few hundred products, move filters into SQL beyond that.
async function loadProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");
  if (!isSupabaseConfigured()) return demoProducts;
  const { createAnonClient } = await import("@/lib/supabase/anon");
  const { data, error } = await createAnonClient()
    .from("products")
    .select("id, slug, name, price, compare_at, summary, description, colors, sizes, specs, stock, popularity, created_at, categories(slug), product_images(url, alt, position)")
    .eq("active", true);
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (data as unknown as ProductRow[]).map(toProduct);
}

async function loadReviews(productId: string): Promise<Review[]> {
  "use cache";
  cacheTag(REVIEWS_TAG);
  cacheLife("minutes");
  if (!isSupabaseConfigured()) return demoReviews.filter((r) => r.productId === productId);
  const { createAnonClient } = await import("@/lib/supabase/anon");
  const { data, error } = await createAnonClient()
    .from("reviews")
    .select("id, product_id, author_name, rating, title, body, created_at")
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(`Could not load reviews: ${error.message}`);
  return data.map((r) => ({ id: r.id, productId: r.product_id, author: r.author_name, rating: r.rating, title: r.title, body: r.body, createdAt: r.created_at, demo: false }));
}

export async function getCategories(): Promise<Category[]> {
  return loadCategories();
}

export async function getCategory(slug: string): Promise<Category | undefined> {
  return (await loadCategories()).find((c) => c.slug === slug);
}

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  return queryProducts([...(await loadProducts())], query);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  const p = (await loadProducts()).find((x) => x.slug === slug);
  if (!p) return undefined;
  const reviews = await loadReviews(p.id);
  return { ...p, reviewCount: reviews.length, rating: reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : null };
}

export async function getRelated(product: Product, limit = 4): Promise<Product[]> {
  const all = await loadProducts();
  const same = all.filter((p) => p.category === product.category && p.id !== product.id);
  const others = all.filter((p) => p.category !== product.category).sort((a, b) => b.popularity - a.popularity);
  return [...same, ...others].slice(0, limit);
}

export async function getReviews(productId: string): Promise<Review[]> {
  return loadReviews(productId);
}

export async function getFeaturedReviews(limit = 3): Promise<(Review & { productName: string; productSlug: string })[]> {
  const all = await loadProducts();
  const pool = isSupabaseConfigured()
    ? (await Promise.all(all.slice().sort((a, b) => b.popularity - a.popularity).slice(0, 8).map((p) => loadReviews(p.id)))).flat()
    : demoReviews;
  return pool
    .filter((r) => r.rating >= 4)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
    .flatMap((r) => {
      const p = all.find((x) => x.id === r.productId);
      return p ? [{ ...r, productName: p.name, productSlug: p.slug }] : [];
    });
}
