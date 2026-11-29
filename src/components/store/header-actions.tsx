"use client";

import Link from "next/link";
import { Heart, ShoppingBag, User } from "lucide-react";
import { itemCount } from "@/lib/cart";
import { cartStore, wishlistStore } from "@/lib/stores";

const iconLink =
  "relative inline-flex size-11 items-center justify-center rounded-md text-ink transition-colors duration-150 hover:bg-surface";

function Count({ n, label }: { n: number; label: string }) {
  if (n <= 0) return null;
  return (
    <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold leading-5 text-accent-ink">
      {n > 99 ? "99+" : n}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

export function HeaderActions() {
  const cart = cartStore.useValue();
  const wishlist = wishlistStore.useValue();
  const count = itemCount(cart);
  return (
    <div className="flex items-center gap-0.5">
      <Link href="/account" className={`${iconLink} max-sm:hidden`} aria-label="Account">
        <User className="size-5" strokeWidth={1.6} aria-hidden />
      </Link>
      <Link href="/wishlist" className={`${iconLink} max-sm:hidden`} aria-label="Wishlist">
        <Heart className="size-5" strokeWidth={1.6} aria-hidden />
        <Count n={wishlist.length} label="saved" />
      </Link>
      <Link href="/cart" className={iconLink} aria-label="Cart">
        <ShoppingBag className="size-5" strokeWidth={1.6} aria-hidden />
        <Count n={count} label="items in cart" />
      </Link>
    </div>
  );
}
