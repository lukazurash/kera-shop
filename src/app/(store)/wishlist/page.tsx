import type { Metadata } from "next";
import { WishlistView } from "@/components/store/wishlist-view";
import { Container } from "@/components/ui/container";
import { getLiteCatalog } from "@/lib/catalog-lite";

export const metadata: Metadata = { title: "Your wishlist", robots: { index: false } };

export default async function WishlistPage() {
  const catalog = await getLiteCatalog();
  return (
    <main id="main">
      <Container className="pb-24 pt-12">
        <h1 className="text-5xl sm:text-6xl">Your wishlist</h1>
        <WishlistView catalog={catalog} />
      </Container>
    </main>
  );
}
