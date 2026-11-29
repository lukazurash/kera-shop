import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getCategories, getProducts } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const page = (path: string, priority: number) => ({ url: `${site.url}${path}`, priority });
  return [
    page("/", 1),
    page("/shop", 0.9),
    page("/about", 0.5),
    page("/contact", 0.5),
    ...categories.map((c) => page(`/shop/${c.slug}`, 0.8)),
    ...products.map((p) => ({ ...page(`/product/${p.slug}`, 0.7), images: p.images.map((i) => i.url) })),
  ];
}
