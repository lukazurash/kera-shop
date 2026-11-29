import { getProducts } from "@/lib/catalog";

// The few fields the cart and wishlist need to show current prices and stock.
export type LiteProduct = { id: string; slug: string; name: string; image: string; price: number; compareAt: number | null; stock: number; summary: string };

export async function getLiteCatalog(): Promise<LiteProduct[]> {
  return (await getProducts()).map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: p.images[0].url,
    price: p.price,
    compareAt: p.compareAt,
    stock: p.stock,
    summary: p.summary,
  }));
}
