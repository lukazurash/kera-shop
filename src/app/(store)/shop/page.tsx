import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopFallback, ShopView } from "@/components/store/shop-view";

export const metadata: Metadata = {
  title: "Shop all products",
  description: "Chairs, tables, sofas, storage, lighting, decoration, kitchen goods and tools, priced in lari.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <Suspense fallback={<ShopFallback />}>
      <ShopView searchParams={searchParams} />
    </Suspense>
  );
}
