import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopFallback, ShopView } from "@/components/store/shop-view";
import { getCategories, getCategory } from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const c = await getCategory((await params).category);
  if (!c) return {};
  return {
    title: c.name,
    description: `${c.description} Priced in lari and delivered across Georgia.`,
    alternates: { canonical: `/shop/${c.slug}` },
    openGraph: { images: [{ url: c.image }] },
  };
}

async function CategoryContent({ params, searchParams }: PageProps<"/shop/[category]">) {
  const { category } = await params;
  if (!(await getCategory(category))) notFound();
  return <ShopView category={category} searchParams={searchParams} />;
}

export default function CategoryPage(props: PageProps<"/shop/[category]">) {
  return (
    <Suspense fallback={<ShopFallback />}>
      <CategoryContent {...props} />
    </Suspense>
  );
}
