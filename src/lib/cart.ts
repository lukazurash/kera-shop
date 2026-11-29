import { site } from "@/config/site";

// Pure cart maths, shared by the browser cart and the server order check.

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number; // tetri, for display only; the server re-reads prices when an order is placed
  color: string | null;
  size: string | null;
  qty: number;
  maxQty: number;
};

export const MAX_PER_LINE = 20;

export function lineKey(l: Pick<CartLine, "productId" | "color" | "size">): string {
  return `${l.productId}|${l.color ?? ""}|${l.size ?? ""}`;
}

export function addLine(lines: CartLine[], add: CartLine): CartLine[] {
  const key = lineKey(add);
  const existing = lines.find((l) => lineKey(l) === key);
  const cap = (n: number, max: number) => Math.max(0, Math.min(n, max, MAX_PER_LINE));
  if (existing) {
    return lines.map((l) => (lineKey(l) === key ? { ...l, maxQty: add.maxQty, price: add.price, qty: cap(l.qty + add.qty, add.maxQty) } : l));
  }
  return [...lines, { ...add, qty: cap(add.qty, add.maxQty) }].filter((l) => l.qty > 0);
}

export function setQty(lines: CartLine[], key: string, qty: number): CartLine[] {
  return lines
    .map((l) => (lineKey(l) === key ? { ...l, qty: Math.max(0, Math.min(Math.floor(qty), l.maxQty, MAX_PER_LINE)) } : l))
    .filter((l) => l.qty > 0);
}

export function subtotal(lines: { price: number; qty: number }[]): number {
  return lines.reduce((n, l) => n + l.price * l.qty, 0);
}

export function itemCount(lines: { qty: number }[]): number {
  return lines.reduce((n, l) => n + l.qty, 0);
}

// Delivery fee in tetri. `city` is a city slug; null means not chosen yet (the Tbilisi fee is shown as an estimate).
export function shippingFee(sub: number, city: string | null): number {
  if (sub <= 0) return 0;
  if (sub >= site.delivery.freeFrom * 100) return 0;
  return (city === null || city === "tbilisi" ? site.delivery.tbilisi : site.delivery.regions) * 100;
}

export function isCartLine(v: unknown): v is CartLine {
  if (!v || typeof v !== "object") return false;
  const l = v as Record<string, unknown>;
  return (
    typeof l.productId === "string" && typeof l.slug === "string" && typeof l.name === "string" &&
    typeof l.image === "string" && Number.isInteger(l.price) && Number.isInteger(l.qty) && Number.isInteger(l.maxQty) &&
    (l.color === null || typeof l.color === "string") && (l.size === null || typeof l.size === "string")
  );
}
