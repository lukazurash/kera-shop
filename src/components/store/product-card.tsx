import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";
import { availability, type Product } from "@/lib/types";
import { cn } from "@/lib/cn";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({ product, isNew, layout = "grid", sizes }: { product: Product; isNew?: boolean; layout?: "grid" | "list"; sizes?: string }) {
  const stock = availability(product.stock);
  const onSale = product.compareAt != null && product.compareAt > product.price;
  const list = layout === "list";
  return (
    <article className={cn("group relative", list && "grid grid-cols-[120px_1fr] gap-5 sm:grid-cols-[200px_1fr]")}>
      <div className="relative overflow-hidden rounded-md bg-surface">
        <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden className="block">
          <Image
            src={product.images[0].url}
            alt=""
            width={800}
            height={1000}
            sizes={sizes ?? (list ? "200px" : "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw")}
            className={cn("aspect-[4/5] w-full object-cover transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.03]", stock === "out" && "opacity-70")}
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex gap-1.5">
          {onSale && <Badge tone="accent">Sale</Badge>}
          {isNew && <Badge className="bg-paper">New</Badge>}
        </div>
        <WishlistButton productId={product.id} name={product.name} className="absolute right-2 top-2" />
      </div>
      <div className={cn(list ? "flex flex-col justify-center gap-2" : "mt-3")}>
        <h3 className="font-sans text-[0.98rem] font-medium leading-snug">
          <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent">
            {product.name}
          </Link>
        </h3>
        {list && <p className="text-muted">{product.summary}</p>}
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3">
          <Price amount={product.price} compareAt={product.compareAt} />
          <span className={cn("text-sm", stock === "out" ? "text-danger" : stock === "low" ? "text-accent-strong" : "text-muted")}>
            {stock === "out" ? "Out of stock" : stock === "low" ? `Only ${product.stock} left` : "In stock"}
          </span>
        </div>
      </div>
    </article>
  );
}
