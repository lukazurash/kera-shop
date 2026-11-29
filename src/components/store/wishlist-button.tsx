"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { wishlistStore } from "@/lib/stores";

export function WishlistButton({ productId, name, className, withLabel }: { productId: string; name: string; className?: string; withLabel?: boolean }) {
  const list = wishlistStore.useValue();
  const saved = list.includes(productId);

  function toggle() {
    wishlistStore.set((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]));
    toast(saved ? `Removed ${name} from your wishlist` : `Saved ${name} to your wishlist`);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className={cn(
        "z-10 inline-flex min-h-11 items-center justify-center gap-2 rounded-md transition-[transform,background-color] duration-200 active:scale-95",
        withLabel ? "border border-ink/80 px-5 hover:bg-surface" : "size-11 bg-paper/90 hover:bg-paper",
        className,
      )}
    >
      <Heart className={cn("size-5 transition-colors", saved ? "fill-accent text-accent" : "text-ink")} strokeWidth={1.6} aria-hidden />
      {withLabel && <span>{saved ? "Saved" : "Save to wishlist"}</span>}
    </button>
  );
}
