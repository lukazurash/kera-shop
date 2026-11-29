import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Banknote, Ruler, Truck } from "lucide-react";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { ProductCard } from "@/components/store/product-card";
import { SectionHead } from "@/components/store/section-head";
import { WordHighlight } from "@/components/store/word-highlight";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { site } from "@/config/site";
import { HERO_IMAGE } from "@/data/demo-catalog";
import { getCategories, getFeaturedReviews, getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

/* taste-skill deal: kind product (furniture and home goods sold online) · palette steel-orange (stone ground like
   concrete floors and linen, one burnt-orange accent for prices on sale and the statement's strong word) ·
   Fraunces/Figtree · hero photo · moment word-highlight · nav-split · footer-columns · close-type · dark-band ·
   buttons solid · mark stack */

export default async function Home() {
  const [categories, bestSellers, newest, all, reviews] = await Promise.all([
    getCategories(),
    getProducts({ sort: "popular" }),
    getProducts({ sort: "newest" }),
    getProducts({ onSale: true, sort: "popular" }),
    getFeaturedReviews(3),
  ]);
  const cheapest = Math.min(...bestSellers.map((p) => p.price));
  const newIds = new Set(newest.slice(0, 6).map((p) => p.id));
  const why = [
    { icon: Truck, title: "Delivery across Georgia", body: `${site.delivery.tbilisi} ₾ in Tbilisi, ${site.delivery.regions} ₾ to other cities, free on orders over ${site.delivery.freeFrom} ₾.` },
    { icon: Banknote, title: "Pay when it arrives", body: "Pay in cash when your order is at your door. Nothing is charged online." },
    { icon: Ruler, title: "Every measurement listed", body: "Each product page lists its size, materials and weight, so you know it fits before you order." },
    { icon: BadgeCheck, title: "Prices in lari", body: "The price you see is the price you pay, with the delivery fee shown before you place the order." },
  ];

  return (
    <main id="main">
      {/* Hero: full-bleed photograph, the words in a solid box on its calm left side. */}
      <section data-enter aria-labelledby="hero-h" className="relative isolate min-h-[calc(100svh-6.375rem)] overflow-hidden max-lg:flex max-lg:flex-col">
        <Image
          data-enter-img
          src={HERO_IMAGE.url}
          alt={HERO_IMAGE.alt}
          fill
          preload
          sizes="100vw"
          className="-z-10 object-cover object-[70%_50%] max-lg:!relative max-lg:!h-[46svh] max-lg:!w-full"
        />
        <Container className="flex min-h-[inherit] items-center py-10 max-lg:min-h-0 max-lg:py-8">
          <div className="max-w-[628px] rounded-lg bg-bg p-0 lg:p-12">
            <p data-enter-item className="text-sm font-medium uppercase tracking-[0.18em] text-muted">Furniture and home goods</p>
            <h1 id="hero-h" data-enter-item className="mt-4 text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-[5rem]">
              Furniture for homes across Georgia
            </h1>
            <p data-enter-item className="mt-6 max-w-[42ch] text-lg text-muted sm:text-xl">
              Oak chairs, deep sofas, lamps and kitchenware from {formatPrice(cheapest)}, priced in lari and delivered to your door.
            </p>
            <div data-enter-item className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/shop" size="lg">Shop all products</ButtonLink>
              <ButtonLink href="/shop/sofas" variant="secondary" size="lg">Browse sofas</ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="cats-h" className="py-24">
        <Container>
          <SectionHead id="cats-h" title="Shop by room and use" link={{ href: "/shop", label: "See every product" }} />
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-3">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug} className="group relative">
                <div className="overflow-hidden rounded-md bg-surface">
                  <Image src={c.image} alt="" width={800} height={600} sizes="(min-width: 640px) 33vw, 50vw" className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.03]" />
                </div>
                <h3 className="mt-3 font-sans text-lg font-medium">
                  <Link href={`/shop/${c.slug}`} className="after:absolute after:inset-0 hover:underline hover:underline-offset-4">{c.name}</Link>
                </h3>
                <p className="text-sm text-muted max-sm:hidden">{c.description}</p>
              </li>
            ))}
          </ul>
          <ul className="mt-8 flex flex-wrap gap-2">
            {categories.slice(6).map((c) => (
              <li key={c.slug}>
                <Link href={`/shop/${c.slug}`} className="inline-flex min-h-11 items-center rounded-md border border-line px-4 transition-colors hover:border-ink">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="best-h" className="border-t border-line py-24">
        <Container>
          <SectionHead id="best-h" title="Best sellers" lead="What customers order most often this season." link={{ href: "/shop?sort=popular", label: "Shop best sellers" }} />
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {bestSellers.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} isNew={newIds.has(p.id)} />)}
          </div>
        </Container>
      </section>

      {/* Dealt moment: word-highlight. */}
      <section data-moment="word-highlight" aria-label="How we choose" className="py-28">
        <Container>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted">How we choose</p>
          <div className="mt-6">
            <WordHighlight
              parts={[
                { text: "We stock things meant to be used every day: oak that can be sanded back, sofa covers that " },
                { text: "zip off for washing", strong: true },
                { text: ", and lamps that take an ordinary bulb you can buy at any corner shop in Georgia." },
              ]}
            />
          </div>
        </Container>
      </section>

      {/* Dark band: special offers. */}
      <section aria-labelledby="offers-h" className="bg-inv-bg py-24 text-inv-ink">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div className="max-w-2xl">
              <h2 id="offers-h" className="text-4xl sm:text-5xl">Special offers</h2>
              <p className="mt-3 text-lg text-inv-muted">Reduced prices while stock lasts.</p>
            </div>
            <ButtonLink href="/shop?sale=1" variant="accent">See every offer</ButtonLink>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-3">
            {all.slice(0, 3).map((p) => (
              <li key={p.id} className="group relative overflow-hidden rounded-md bg-inv-surface">
                <div className="overflow-hidden">
                  <Image src={p.images[0].url} alt="" width={800} height={600} sizes="(min-width: 640px) 33vw, 100vw" className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-(--ease-out) group-hover:scale-[1.03]" />
                </div>
                <div className="flex items-center justify-between gap-4 p-5">
                  <h3 className="font-sans text-lg font-medium">
                    <Link href={`/product/${p.slug}`} className="after:absolute after:inset-0 hover:underline hover:underline-offset-4">{p.name}</Link>
                  </h3>
                  <p className="shrink-0 tabular-nums">
                    <span className="sr-only">Now </span>{formatPrice(p.price)}{" "}
                    <s className="text-sm text-inv-muted"><span className="sr-only">was </span>{formatPrice(p.compareAt!)}</s>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="new-h" className="py-24">
        <Container>
          <SectionHead id="new-h" title="New arrivals" lead="The latest pieces added to the shop." link={{ href: "/shop?sort=newest", label: "Shop new arrivals" }} />
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {newest.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} isNew />)}
          </div>
        </Container>
      </section>

      <section aria-labelledby="why-h" className="border-t border-line bg-surface py-24">
        <Container>
          <h2 id="why-h" className="max-w-2xl text-4xl sm:text-5xl">Why order from {site.name}</h2>
          <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {why.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <Icon className="size-7 text-accent-strong" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-4 font-sans text-lg font-medium">{title}</h3>
                <p className="mt-2 text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="reviews-h" className="py-24">
        <Container>
          <SectionHead id="reviews-h" title="What customers say" lead="Reviews from people who bought from us." />
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {reviews.map((r) => (
              <li key={r.id} className="flex flex-col rounded-md border border-line bg-paper p-6">
                <div className="flex items-center justify-between gap-3">
                  <p aria-label={`${r.rating} out of 5 stars`} className="tracking-[0.15em] text-accent-strong">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</p>
                  {r.demo && <Badge tone="outline">Demo review</Badge>}
                </div>
                <h3 className="mt-4 font-sans text-lg font-medium">{r.title}</h3>
                <p className="mt-2 flex-1 text-muted">{r.body}</p>
                <p className="mt-5 text-sm">
                  {r.author} on <Link href={`/product/${r.productSlug}`} className="underline underline-offset-4 hover:text-accent-strong">{r.productName}</Link>
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Close: large type and the newsletter. */}
      <section aria-labelledby="close-h" className="border-t border-line py-24">
        <Container className="grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 id="close-h" className="text-5xl sm:text-7xl">New pieces, once a month</h2>
            <p className="mt-5 max-w-xl text-lg text-muted">One email when new furniture arrives or prices drop, and nothing else.</p>
          </div>
          <NewsletterForm />
        </Container>
      </section>
    </main>
  );
}
