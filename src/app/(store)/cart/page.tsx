import type { Metadata } from "next";
import { CartView } from "@/components/store/cart-view";
import { Container } from "@/components/ui/container";
import { getLiteCatalog } from "@/lib/catalog-lite";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default async function CartPage() {
  const catalog = await getLiteCatalog();
  return (
    <main id="main">
      <Container className="pb-24 pt-12">
        <h1 className="text-5xl sm:text-6xl">Your cart</h1>
        <CartView catalog={catalog} />
      </Container>
    </main>
  );
}
