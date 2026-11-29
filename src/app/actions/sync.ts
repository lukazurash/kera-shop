"use server";

import { z } from "zod";
import type { CartLine } from "@/lib/cart";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// Keeps a signed-in customer's cart and wishlist in the database, so they follow them between devices.
// Guests keep both in the browser only. Returns null when nobody is signed in.

const lineSchema = z.object({
  productId: z.uuid(),
  color: z.string().max(60).nullable(),
  size: z.string().max(60).nullable(),
  qty: z.number().int().min(1).max(20),
});
const input = z.object({
  mode: z.enum(["merge", "replace"]),
  cart: z.array(lineSchema).max(50),
  wishlist: z.array(z.uuid()).max(200),
});

type Synced = { cart: CartLine[]; wishlist: string[] };

export async function syncAccount(raw: unknown): Promise<Synced | null> {
  if (!isSupabaseConfigured()) return null;
  // Lines from the demo catalog (non-uuid ids) are dropped here rather than failing the whole sync.
  const data = raw as { mode?: unknown; cart?: { productId?: unknown }[]; wishlist?: unknown[] };
  const cleaned = {
    mode: data?.mode,
    cart: Array.isArray(data?.cart) ? data.cart.filter((l) => z.uuid().safeParse(l?.productId).success) : [],
    wishlist: Array.isArray(data?.wishlist) ? data.wishlist.filter((id) => z.uuid().safeParse(id).success) : [],
  };
  const parsed = input.safeParse(cleaned);
  if (!parsed.success) return null;

  const { createSessionClient } = await import("@/lib/supabase/server");
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  let cart = parsed.data.cart.map((l) => ({ ...l, color: l.color ?? "", size: l.size ?? "" }));
  let wishlist = parsed.data.wishlist;

  if (parsed.data.mode === "merge") {
    const [{ data: savedCart }, { data: savedWish }] = await Promise.all([
      supabase.from("cart_items").select("product_id, color, size, qty"),
      supabase.from("wishlist_items").select("product_id"),
    ]);
    const byKey = new Map(cart.map((l) => [`${l.productId}|${l.color}|${l.size}`, l]));
    for (const s of savedCart ?? []) {
      const key = `${s.product_id}|${s.color}|${s.size}`;
      const local = byKey.get(key);
      byKey.set(key, { productId: s.product_id, color: s.color, size: s.size, qty: Math.max(local?.qty ?? 0, s.qty) });
    }
    cart = [...byKey.values()];
    wishlist = [...new Set([...wishlist, ...(savedWish ?? []).map((w) => w.product_id)])];
  }

  // Look up current product data; anything no longer sold is dropped.
  const ids = [...new Set([...cart.map((l) => l.productId), ...wishlist])];
  const { data: products } = ids.length
    ? await supabase.from("products").select("id, slug, name, price, stock, product_images(url, position)").in("id", ids)
    : { data: [] as { id: string; slug: string; name: string; price: number; stock: number; product_images: { url: string; position: number }[] }[] };
  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  cart = cart.filter((l) => byId.has(l.productId)).map((l) => ({ ...l, qty: Math.min(l.qty, Math.max(byId.get(l.productId)!.stock, 1), 20) }));
  wishlist = wishlist.filter((id) => byId.has(id));

  // Replace the saved rows with the result (RLS keeps this to the user's own rows).
  await supabase.from("cart_items").delete().eq("user_id", user.id);
  if (cart.length) {
    await supabase.from("cart_items").insert(cart.map((l) => ({ user_id: user.id, product_id: l.productId, color: l.color, size: l.size, qty: l.qty })));
  }
  await supabase.from("wishlist_items").delete().eq("user_id", user.id);
  if (wishlist.length) await supabase.from("wishlist_items").insert(wishlist.map((id) => ({ user_id: user.id, product_id: id })));

  return {
    wishlist,
    cart: cart.map((l) => {
      const p = byId.get(l.productId)!;
      const img = [...p.product_images].sort((a, b) => a.position - b.position)[0]?.url ?? "/placeholder-product.svg";
      return { productId: p.id, slug: p.slug, name: p.name, image: img, price: p.price, color: l.color || null, size: l.size || null, qty: l.qty, maxQty: p.stock };
    }),
  };
}
