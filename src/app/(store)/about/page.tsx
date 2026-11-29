import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { site } from "@/config/site";
import { categories } from "@/data/demo-catalog";

export const metadata: Metadata = {
  title: "About us",
  description: `${site.name} sells furniture and home goods across Georgia, priced in lari and paid on delivery.`,
  alternates: { canonical: "/about" },
};

const values = [
  { title: "Made to be used", body: "We choose solid wood that can be sanded, covers that come off for washing, and lamps that take ordinary bulbs." },
  { title: "Clear prices", body: "Every price is in lari. Delivery is shown before you order, and nothing is added at the door." },
  { title: "Every measurement", body: "Each product lists its size, weight and materials, so you can check it fits your room before you buy." },
  { title: "Honest reviews", body: "Reviews come from signed-in customers. We do not edit them or hide the low ones." },
];

export default function AboutPage() {
  return (
    <main id="main">
      <Container className="pb-12 pt-12">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted">About {site.name}</p>
        <h1 className="mt-4 max-w-4xl text-5xl sm:text-7xl">A shop for the room everyone gathers in</h1>
      </Container>
      <Container>
        <div className="grid gap-4 sm:grid-cols-2">
          <Image src={categories[2].image} alt="A light grey sofa in a bright living room" width={1200} height={900} sizes="(min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-md object-cover" />
          <Image src={categories[1].image} alt="A wooden dining table set for six" width={1200} height={900} sizes="(min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-md object-cover" />
        </div>
      </Container>

      <section aria-labelledby="story-h" className="py-24">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="story-h" className="text-4xl sm:text-5xl">Our story</h2>
          <div className="space-y-5 text-lg leading-relaxed">
            <p>
              Kera is the Georgian word for the hearth: the warm centre of a home, where people sit down together. We named the shop after it because that is
              what good furniture is for.
            </p>
            <p>
              We started {site.name} to make it simpler to furnish a home in Georgia: a short range of chairs, tables, sofas, lamps and kitchen goods, each one
              described properly, priced in lari, and delivered to your door in Tbilisi and the regions.
            </p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="mission-h" className="bg-inv-bg py-24 text-inv-ink">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="mission-h" className="text-4xl sm:text-5xl">Our mission</h2>
          <p className="text-2xl leading-snug sm:text-3xl">Well-made furniture and home goods, at fair prices, with nothing hidden between the shop and your door.</p>
        </Container>
      </section>

      <section aria-labelledby="values-h" className="py-24">
        <Container>
          <h2 id="values-h" className="text-4xl sm:text-5xl">What we stand by</h2>
          <ul className="mt-12 grid gap-10 sm:grid-cols-2">
            {values.map((v) => (
              <li key={v.title} className="border-t border-line pt-6">
                <h3 className="font-sans text-xl font-medium">{v.title}</h3>
                <p className="mt-2 text-muted">{v.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="trust-h" className="border-t border-line bg-surface py-24">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="trust-h" className="text-4xl sm:text-5xl">Why you can order with confidence</h2>
          <div>
            <ul className="space-y-4 text-lg">
              <li>You pay in cash when the order arrives, so you see it before you pay.</li>
              <li>Your order and its status are always visible in your account.</li>
              <li>Your details are used only to deliver your order. We never sell them.</li>
              <li>Questions go to a real person at {site.contact.email}.</li>
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/shop" size="lg">Shop all products</ButtonLink>
              <ButtonLink href="/contact" variant="secondary" size="lg">Contact us</ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
