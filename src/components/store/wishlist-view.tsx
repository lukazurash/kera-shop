"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { Skeleton } from "@/components/ui/skeleton";
import { addLine } from "@/lib/cart";
import type { LiteProduct } from "@/lib/catalog-lite";
import { cartStore, wishlistStore } from "@/lib/stores";

export function WishlistView({ catalog }: { catalog: LiteProduct[] }) {
  const ids = wishlistStore.useValue();
  const hydrated = wishlistStore.useHydrated();
  const items = ids.map((id) => catalog.find((p) => p.id === id)).filter((p): p is LiteProduct => Boolean(p));

  if (!hydrated) return <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[4/5]" />)}</div>;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 py-16">
        <Heart className="size-8 text-muted" strokeWidth={1.5} aria-hidden />
        <h2 className="text-3xl">Nothing saved yet</h2>
        <p className="text-muted">Tap the heart on any product to keep it here for later.</p>
        <ButtonLink href="/shop">Browse products</ButtonLink>
      </div>
    );
  }

  return (
    <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
      {items.map((p) => (
        <li key={p.id} className="flex flex-col">
          <Link href={`/product/${p.slug}`} className="group overflow-hidden rounded-md bg-surface">
            <Image src={p.image} alt={p.name} width={600} height={750} sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          </Link>
          <h2 className="mt-3 font-sans font-medium"><Link href={`/product/${p.slug}`} className="hover:underline hover:underline-offset-4">{p.name}</Link></h2>
          <Price amount={p.price} compareAt={p.compareAt} className="mt-1" />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              disabled={p.stock <= 0}
              onClick={() => {
                cartStore.set((ls) => addLine(ls, { productId: p.id, slug: p.slug, name: p.name, image: p.image, price: p.price, color: null, size: null, qty: 1, maxQty: p.stock }));
                toast.success(`Added ${p.name} to your cart`);
              }}
            >
              {p.stock <= 0 ? "Out of stock" : "Add to cart"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => wishlistStore.set((l) => l.filter((x) => x !== p.id))}>
              Remove<span className="sr-only"> {p.name}</span>
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
