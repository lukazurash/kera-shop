"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ButtonLink } from "@/components/ui/button";
import { Quantity } from "@/components/ui/quantity";
import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";
import { lineKey, setQty, shippingFee, subtotal } from "@/lib/cart";
import type { LiteProduct } from "@/lib/catalog-lite";
import { formatPrice } from "@/lib/format";
import { cartStore } from "@/lib/stores";

export function CartView({ catalog }: { catalog: LiteProduct[] }) {
  const lines = cartStore.useValue();
  const hydrated = cartStore.useHydrated();
  const byId = new Map(catalog.map((p) => [p.id, p]));

  // Bring saved lines up to date with today's prices and stock; drop products that no longer exist.
  useEffect(() => {
    if (!hydrated) return;
    const current = cartStore.get();
    let changed = false;
    const next = current.flatMap((l) => {
      const p = byId.get(l.productId);
      if (!p) { changed = true; return []; }
      const qty = Math.min(l.qty, Math.max(p.stock, 0));
      if (p.price !== l.price || p.stock !== l.maxQty || qty !== l.qty) changed = true;
      return qty > 0 ? [{ ...l, price: p.price, maxQty: p.stock, qty }] : [];
    });
    if (changed) {
      cartStore.set(next);
      toast("Your cart was updated with current prices and stock.");
    }
    // Runs once after the saved cart loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  if (!hydrated) {
    return (
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">{[0, 1].map((i) => <Skeleton key={i} className="h-36" />)}</div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 py-16">
        <ShoppingBag className="size-8 text-muted" strokeWidth={1.5} aria-hidden />
        <h2 className="text-3xl">Your cart is empty</h2>
        <p className="text-muted">Add something you like and it will wait here, even if you close the page.</p>
        <ButtonLink href="/shop">Continue shopping</ButtonLink>
      </div>
    );
  }

  const sub = subtotal(lines);
  const ship = shippingFee(sub, null);
  const toFree = site.delivery.freeFrom * 100 - sub;

  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((l) => {
          const key = lineKey(l);
          return (
            <li key={key} className="grid grid-cols-[96px_1fr] gap-5 py-6 sm:grid-cols-[120px_1fr]">
              <Link href={`/product/${l.slug}`} className="overflow-hidden rounded-md bg-surface">
                <Image src={l.image} alt={l.name} width={240} height={300} sizes="120px" className="aspect-[4/5] w-full object-cover" />
              </Link>
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <div>
                    <h2 className="font-sans text-lg font-medium"><Link href={`/product/${l.slug}`} className="hover:underline hover:underline-offset-4">{l.name}</Link></h2>
                    <p className="text-sm text-muted">{[l.color, l.size].filter(Boolean).join(" · ") || "One option"}</p>
                    <p className="text-sm text-muted">{formatPrice(l.price)} each</p>
                  </div>
                  <p className="font-medium tabular-nums">{formatPrice(l.price * l.qty)}</p>
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-3">
                  <Quantity size="sm" value={l.qty} max={Math.min(l.maxQty, 20)} label={`Quantity of ${l.name}`} onChange={(n) => cartStore.set((ls) => setQty(ls, key, Math.max(1, n)))} />
                  <button
                    type="button"
                    onClick={() => {
                      cartStore.set((ls) => setQty(ls, key, 0));
                      toast(`Removed ${l.name}`, { action: { label: "Undo", onClick: () => cartStore.set((ls) => [...ls, l]) } });
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-muted hover:bg-surface hover:text-ink"
                  >
                    <Trash2 className="size-4" aria-hidden /> Remove<span className="sr-only"> {l.name}</span>
                  </button>
                  {l.qty >= l.maxQty && <span className="text-sm text-accent-strong">Maximum in stock</span>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside aria-labelledby="summary-h" className="h-fit rounded-lg bg-paper p-6 lg:sticky lg:top-32">
        <h2 id="summary-h" className="text-2xl">Order summary</h2>
        <dl className="mt-6 space-y-3">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(sub)}</dd></div>
          <div className="flex justify-between">
            <dt>Delivery <span className="text-sm text-muted">(Tbilisi estimate)</span></dt>
            <dd className="tabular-nums">{ship === 0 ? "Free" : formatPrice(ship)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-medium"><dt>Total</dt><dd className="tabular-nums">{formatPrice(sub + ship)}</dd></div>
        </dl>
        {toFree > 0 && <p className="mt-4 text-sm text-muted">Add {formatPrice(toFree)} more for free delivery.</p>}
        <p className="mt-2 text-sm text-muted">Other cities: {site.delivery.regions} ₾. The exact fee is set at checkout.</p>
        <div className="mt-6 flex flex-col gap-3">
          <ButtonLink href="/checkout" variant="accent" size="lg">Proceed to checkout</ButtonLink>
          <ButtonLink href="/shop" variant="ghost">Continue shopping</ButtonLink>
        </div>
      </aside>
    </div>
  );
}
