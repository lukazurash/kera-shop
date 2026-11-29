import Link from "next/link";
import { Container } from "@/components/ui/container";
import { site } from "@/config/site";
import { getCategories } from "@/lib/catalog";
import { Logo } from "./logo";

const link = "inline-flex min-h-11 items-center text-inv-muted transition-colors hover:text-inv-ink";

export async function Footer() {
  const categories = await getCategories();
  return (
    <footer className="mt-auto bg-inv-bg text-inv-ink">
      <Container className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo inverted className="text-inv-ink" />
          <p className="mt-4 max-w-xs text-inv-muted">{site.tagline}.</p>
        </div>
        <nav aria-label="Shop">
          <h2 className="font-sans text-sm font-medium uppercase tracking-[0.14em] text-inv-ink">Shop</h2>
          <ul className="mt-3">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug}><Link className={link} href={`/shop/${c.slug}`}>{c.name}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Help">
          <h2 className="font-sans text-sm font-medium uppercase tracking-[0.14em] text-inv-ink">Help</h2>
          <ul className="mt-3">
            <li><Link className={link} href="/about">About {site.name}</Link></li>
            <li><Link className={link} href="/contact">Contact us</Link></li>
            <li><Link className={link} href="/account">Your account</Link></li>
            <li><Link className={link} href="/account/orders">Order history</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-sans text-sm font-medium uppercase tracking-[0.14em] text-inv-ink">Contact</h2>
          <ul className="mt-3">
            <li><a className={link} href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>
            <li className="flex min-h-11 items-center text-inv-muted">{site.contact.district}</li>
            <li><a className={link} href={site.social.instagram} rel="noopener noreferrer" target="_blank">Instagram</a></li>
            <li><a className={link} href={site.social.facebook} rel="noopener noreferrer" target="_blank">Facebook</a></li>
          </ul>
        </div>
      </Container>
      <Container className="flex flex-col gap-2 border-t border-inv-surface py-6 text-sm text-inv-muted sm:flex-row sm:justify-between">
        <p>© 2026 {site.name}. Prices in Georgian lari (₾).</p>
        <p>Photographs from Unsplash.</p>
      </Container>
    </footer>
  );
}
