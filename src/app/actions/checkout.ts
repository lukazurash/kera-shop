"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { site } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";
import { CATALOG_TAG } from "@/lib/catalog";
import { paymentMethods } from "@/lib/payments";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkoutSchema, fieldErrors } from "@/lib/validation";

export type CheckoutResult =
  | { status: "ok"; orderId: string; number: number }
  | { status: "error"; message: string; fields?: Record<string, string> };

const ERRORS: [RegExp, string][] = [
  [/OUT_OF_STOCK:(.*)/, "Sorry, there is not enough stock left of $1. Lower the quantity in your cart."],
  [/PRODUCT_GONE/, "One of the products in your cart is no longer sold. Remove it from your cart and try again."],
  [/BAD_DISCOUNT/, "That discount code is not valid for this order."],
  [/PAYMENT_UNAVAILABLE/, "That payment method is not available."],
  [/EMPTY_CART|BAD_QTY/, "Your cart is empty or has an invalid quantity."],
];

export async function placeOrder(raw: unknown): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const o = parsed.data;

  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Demo mode: orders cannot be placed until the database is connected. Nothing was ordered or charged." };
  }
  if (!paymentMethods().find((m) => m.id === o.paymentMethod)?.available) {
    return { status: "error", message: "Online card payment is not available yet. Choose cash on delivery.", fields: { paymentMethod: "Choose cash on delivery." } };
  }
  if (!o.items.every((i) => z.uuid().safeParse(i.productId).success)) {
    return { status: "error", message: "Your cart has products from the demo catalog. Empty the cart and add them again." };
  }

  const user = await getCurrentUser();
  const { createServiceClient } = await import("@/lib/supabase/admin");
  const db = createServiceClient();

  // The database re-reads every price and stock level inside one transaction.
  const { data, error } = await db.rpc("place_order", {
    p_user_id: user?.id ?? null,
    p_customer: {
      email: o.email, full_name: o.fullName, phone: o.phone, city: o.city, district: o.district,
      street: o.street, building: o.building, apartment: o.apartment, notes: o.notes,
    },
    p_items: o.items.map((i) => ({ product_id: i.productId, qty: i.qty, color: i.color ?? "", size: i.size ?? "" })),
    p_payment_method: o.paymentMethod,
    p_discount_code: o.discountCode || null,
    p_fee_tbilisi: site.delivery.tbilisi * 100,
    p_fee_regions: site.delivery.regions * 100,
    p_free_from: site.delivery.freeFrom * 100,
  });

  if (error) {
    for (const [re, msg] of ERRORS) {
      const m = error.message.match(re);
      if (m) return { status: "error", message: msg.replace("$1", m[1] ?? "an item"), ...(re.source.includes("DISCOUNT") ? { fields: { discountCode: "Not valid for this order." } } : {}) };
    }
    console.error("place_order failed", error.code);
    return { status: "error", message: "Your order could not be placed. Nothing was charged. Please try again." };
  }

  const row = (data as { order_id: string; order_number: number }[])[0];

  if (user && o.saveAddress) {
    const { createSessionClient } = await import("@/lib/supabase/server");
    const supabase = await createSessionClient();
    const { count } = await supabase.from("addresses").select("id", { count: "exact", head: true });
    await supabase.from("addresses").insert({
      user_id: user.id, label: "Home", full_name: o.fullName, phone: o.phone, city: o.city, district: o.district,
      street: o.street, building: o.building, apartment: o.apartment, notes: o.notes, is_default: (count ?? 0) === 0,
    });
  }

  updateTag(CATALOG_TAG); // stock changed
  return { status: "ok", orderId: row.order_id, number: row.order_number };
}

export type DiscountPreview = { status: "ok"; amount: number; code: string } | { status: "error"; message: string };

// Shows the discount before the order is placed. place_order checks the code again when ordering.
export async function previewDiscount(code: string, subtotal: number): Promise<DiscountPreview> {
  const c = String(code).trim().toUpperCase();
  if (!/^[A-Z0-9-]{3,30}$/.test(c) || !Number.isInteger(subtotal) || subtotal < 0) return { status: "error", message: "Enter a valid code." };
  if (!isSupabaseConfigured()) return { status: "error", message: "Discount codes work once the database is connected." };
  const { createServiceClient } = await import("@/lib/supabase/admin");
  const now = new Date().toISOString();
  const { data: d } = await createServiceClient()
    .from("discounts")
    .select("code, kind, value, min_subtotal, starts_at, ends_at, max_uses, used_count")
    .eq("code", c)
    .eq("active", true)
    .maybeSingle();
  const live = d && (!d.starts_at || d.starts_at <= now) && (!d.ends_at || d.ends_at > now) && (d.max_uses == null || d.used_count < d.max_uses);
  if (!live) return { status: "error", message: "That code is not valid." };
  if (subtotal < d.min_subtotal) return { status: "error", message: `This code needs an order of at least ${d.min_subtotal / 100} ₾.` };
  const amount = d.kind === "percent" ? Math.floor((subtotal * d.value) / 100) : Math.min(d.value, subtotal);
  return { status: "ok", amount, code: d.code };
}
