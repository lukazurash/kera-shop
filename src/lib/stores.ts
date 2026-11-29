"use client";

import { isCartLine, type CartLine } from "@/lib/cart";
import { createLocalStore } from "@/lib/local-store";

export const cartStore = createLocalStore<CartLine[]>(
  "kera.cart.v1",
  [],
  (v): v is CartLine[] => Array.isArray(v) && v.every(isCartLine),
);

export const wishlistStore = createLocalStore<string[]>(
  "kera.wishlist.v1",
  [],
  (v): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string"),
);
