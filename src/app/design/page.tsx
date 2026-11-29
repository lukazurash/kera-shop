import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Price } from "@/components/ui/price";
import { Skeleton } from "@/components/ui/skeleton";
import { DesignDemo } from "./design-demo";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false },
};

const colors = [
  ["bg", "Background", "bg-bg border border-line"],
  ["surface", "Surface", "bg-surface"],
  ["paper", "Paper", "bg-paper border border-line"],
  ["ink", "Ink", "bg-ink"],
  ["muted", "Muted", "bg-muted"],
  ["line", "Line", "bg-line"],
  ["accent", "Accent", "bg-accent"],
  ["accent-strong", "Accent strong", "bg-accent-strong"],
] as const;

function DesignSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-14">
      <h2 className="text-3xl">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

export default function DesignPage() {
  return (
    <main id="main">
      <Container className="py-16">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted">Kera, internal page</p>
        <h1 className="mt-3 text-5xl sm:text-6xl">Design system</h1>
        <p className="mt-4 max-w-xl text-muted">Every colour, type size and component the store uses. Hidden from search engines.</p>

        <DesignSection title="Colours">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {colors.map(([token, name, cls]) => (
              <li key={token}>
                <div className={`aspect-[4/3] rounded-md ${cls}`} />
                <p className="mt-2 text-sm font-medium">{name}</p>
                <p className="text-sm text-muted">--color-{token}</p>
              </li>
            ))}
          </ul>
        </DesignSection>

        <DesignSection title="Type">
          <div className="space-y-6">
            <p className="font-display text-6xl sm:text-7xl">Display, Fraunces</p>
            <p className="font-display text-4xl">Heading two for section titles</p>
            <p className="font-display text-2xl">Heading three for product names</p>
            <p className="max-w-2xl text-lg">
              Body large, Figtree. Solid oak frames, wool upholstery and powder-coated steel, chosen to last in everyday homes.
            </p>
            <p className="max-w-2xl">Body, Figtree. Delivery takes two to four working days in Tbilisi.</p>
            <p className="text-sm text-muted">Small, muted. Prices include VAT.</p>
          </div>
        </DesignSection>

        <DesignSection title="Badges and prices">
          <div className="flex flex-wrap items-center gap-3">
            <Badge>Neutral</Badge>
            <Badge tone="accent">Sale</Badge>
            <Badge tone="success">In stock</Badge>
            <Badge tone="outline">New</Badge>
          </div>
          <div className="mt-6 flex flex-wrap items-baseline gap-8 text-xl">
            <Price amount={124900} />
            <Price amount={89900} compareAt={109900} />
            <Price amount={4550} />
          </div>
        </DesignSection>

        <DesignSection title="Loading placeholders">
          <div className="grid max-w-md grid-cols-[96px_1fr] gap-4">
            <Skeleton className="aspect-square" />
            <div className="space-y-3 py-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          </div>
        </DesignSection>

        <DesignDemo />

        <DesignSection title="Links">
          <ButtonLink href="/" variant="secondary">Back to the holding page</ButtonLink>
        </DesignSection>
      </Container>
    </main>
  );
}
