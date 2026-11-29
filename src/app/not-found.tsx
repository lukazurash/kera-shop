import Link from "next/link";
import { Logo } from "@/components/store/logo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <Container className="py-8"><Logo /></Container>
      <Container className="flex flex-1 flex-col items-start justify-center py-24">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted">Error 404</p>
        <h1 className="mt-4 text-5xl sm:text-7xl">This page is not here</h1>
        <p className="mt-5 max-w-lg text-lg text-muted">The link may be old, or the product may no longer be sold. Try the shop, or search for what you need.</p>
        <form action="/shop" role="search" className="mt-8 flex w-full max-w-md gap-3">
          <label htmlFor="nf-search" className="sr-only">Search products</label>
          <input id="nf-search" name="q" type="search" placeholder="Search products" className="min-h-12 flex-1 rounded-md border border-line bg-paper px-4 focus:border-ink focus:outline-none" />
          <button className="min-h-12 rounded-md bg-ink px-5 text-bg">Search</button>
        </form>
        <div className="mt-8 flex gap-3">
          <ButtonLink href="/shop">Go to the shop</ButtonLink>
          <Link href="/" className="inline-flex min-h-12 items-center px-4 underline underline-offset-4">Home</Link>
        </div>
      </Container>
    </main>
  );
}
