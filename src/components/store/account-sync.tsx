"use client";

import { useEffect } from "react";
import { syncAccount } from "@/app/actions/sync";
import { cartStore, wishlistStore } from "@/lib/stores";

const enabled = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

function payload(mode: "merge" | "replace") {
  return {
    mode,
    cart: cartStore.get().map(({ productId, color, size, qty }) => ({ productId, color, size, qty })),
    wishlist: wishlistStore.get(),
  };
}

// Merges the browser cart and wishlist with the account once per visit, then saves changes (debounced).
// For guests the server answers null and nothing else happens.
export function AccountSync() {
  useEffect(() => {
    if (!enabled) return;
    let signedIn = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last = "";

    syncAccount(payload("merge")).then((res) => {
      if (!res) return;
      signedIn = true;
      cartStore.set(res.cart);
      wishlistStore.set(res.wishlist);
      last = JSON.stringify(payload("replace"));
    }).catch(() => {});

    const push = () => {
      if (!signedIn) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const body = payload("replace");
        const json = JSON.stringify(body);
        if (json === last) return;
        last = json;
        syncAccount(body).catch(() => {});
      }, 800);
    };
    const offCart = cartStore.subscribe(push);
    const offWish = wishlistStore.subscribe(push);
    return () => {
      clearTimeout(timer);
      offCart();
      offWish();
    };
  }, []);
  return null;
}
