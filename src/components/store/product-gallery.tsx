"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/types";
import { cn } from "@/lib/cn";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const main = images[active] ?? images[0];
  return (
    <div>
      <div className="overflow-hidden rounded-md bg-surface">
        <Image key={main.url} src={main.url} alt={main.alt || name} width={1200} height={1500} preload sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-[4/5] w-full object-cover" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3" aria-label="Product photographs">
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photograph ${i + 1} of ${images.length}`}
                aria-pressed={i === active}
                className={cn("block w-full overflow-hidden rounded-md border-2 transition-colors", i === active ? "border-ink" : "border-transparent hover:border-line")}
              >
                <Image src={img.url} alt="" width={200} height={250} sizes="120px" className="aspect-[4/5] w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
