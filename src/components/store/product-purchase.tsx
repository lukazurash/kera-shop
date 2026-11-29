"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Quantity } from "@/components/ui/quantity";
import { addLine, MAX_PER_LINE } from "@/lib/cart";
import { cn } from "@/lib/cn";
import { cartStore } from "@/lib/stores";
import type { Product } from "@/lib/types";
import { WishlistButton } from "./wishlist-button";

export function ProductPurchase({ product }: { product: Pick<Product, "id" | "slug" | "name" | "price" | "stock" | "colors" | "sizes" | "images"> }) {
  const router = useRouter();
  const [color, setColor] = useState(product.colors[0]?.name ?? null);
  const [size, setSize] = useState(product.sizes[0] ?? null);
  const [qty, setQty] = useState(1);
  const max = Math.min(product.stock, MAX_PER_LINE);
  const out = product.stock <= 0;

  function add() {
    cartStore.set((lines) =>
      addLine(lines, {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0].url,
        price: product.price,
        color,
        size,
        qty,
        maxQty: product.stock,
      }),
    );
    toast.success(`Added ${qty} × ${product.name} to your cart`, {
      action: { label: "View cart", onClick: () => router.push("/cart") },
    });
  }

  return (
    <div className="space-y-6">
      {product.colors.length > 0 && (
        <fieldset>
          <legend className="text-sm font-medium">Colour: <span className="font-normal text-muted">{color}</span></legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <label key={c.name} className="cursor-pointer">
                <input type="radio" name="color" value={c.name} checked={color === c.name} onChange={() => setColor(c.name)} className="peer sr-only" />
                <span className="flex min-h-11 items-center gap-2 rounded-md border border-line px-3 transition-colors peer-checked:border-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:border-muted">
                  <span className="size-5 rounded-full border border-ink/15" style={{ background: c.hex }} aria-hidden />
                  {c.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {product.sizes.length > 0 && (
        <fieldset>
          <legend className="text-sm font-medium">Size</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <label key={s} className="cursor-pointer">
                <input type="radio" name="size" value={s} checked={size === s} onChange={() => setSize(s)} className="peer sr-only" />
                <span className="flex min-h-11 items-center rounded-md border border-line px-4 transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:border-muted">
                  {s}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <p className={cn("text-sm", out ? "text-danger" : product.stock <= 5 ? "text-accent-strong" : "text-success")}>
        {out ? "Out of stock. Save it to your wishlist and check back soon." : product.stock <= 5 ? `Only ${product.stock} left in stock` : "In stock, ready to deliver"}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {!out && <Quantity value={qty} max={max} onChange={(n) => setQty(Math.max(1, Math.min(n, max)))} />}
        <Button variant="accent" size="lg" onClick={add} disabled={out} className="flex-1 sm:flex-none">
          {out ? "Out of stock" : "Add to cart"}
        </Button>
        <WishlistButton productId={product.id} name={product.name} withLabel className="min-h-14" />
      </div>
      <p className="text-sm text-muted">
        Delivery is calculated at checkout. <Link href="/cart" className="underline underline-offset-4 hover:text-ink">Go to cart</Link>
      </p>
    </div>
  );
}
