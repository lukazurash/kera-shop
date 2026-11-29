export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Received",
  confirmed: "Confirmed",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const PAYMENT_LABEL: Record<string, string> = {
  cash_on_delivery: "Cash on delivery",
  card: "Card",
};

export function cityName(slug: string): string {
  return slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : "";
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 864e5).toISOString();
}
