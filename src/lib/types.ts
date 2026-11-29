// Shared shapes for the store. Money is always an integer number of tetri (1 GEL = 100 tetri).

export type Category = {
  slug: string;
  name: string;
  description: string;
  image: string;
};

export type ProductImage = { url: string; alt: string };
export type ProductColor = { name: string; hex: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string; // Category.slug
  price: number;
  compareAt: number | null;
  summary: string;
  description: string;
  images: ProductImage[];
  colors: ProductColor[];
  sizes: string[];
  specs: Record<string, string>;
  stock: number;
  popularity: number; // units sold, used for "best sellers" and sorting
  rating: number | null; // average stars, null until reviewed
  reviewCount: number;
  createdAt: string; // ISO date
};

export type Review = {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  demo: boolean; // true for sample reviews shown before real ones exist
};

export type Availability = "in-stock" | "low" | "out";

export function availability(stock: number): Availability {
  if (stock <= 0) return "out";
  if (stock <= 5) return "low";
  return "in-stock";
}
