import Link from "next/link";
import { Search } from "lucide-react";
import { Container } from "@/components/ui/container";
import { site } from "@/config/site";
import { getCategories } from "@/lib/catalog";
import { HeaderActions } from "./header-actions";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { mainNav, secondaryNav } from "./nav-links";

const navLink =
  "relative inline-flex min-h-11 items-center text-[0.95rem] text-ink after:absolute after:bottom-2.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-200 hover:after:scale-x-100";

export async function Header() {
  const categories = await getCategories();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur supports-[backdrop-filter]:bg-bg/85">
      <p className="bg-ink py-2 text-center text-[0.8rem] text-inv-ink">
        Free delivery across Georgia on orders over {site.delivery.freeFrom} ₾
      </p>
      <Container className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex items-center gap-1">
          <MobileMenu categories={categories.map(({ slug, name }) => ({ slug, name }))} />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-6">
              {mainNav.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={navLink}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <Logo />
        <div className="flex items-center justify-end gap-4">
          <ul className="hidden items-center gap-6 xl:flex">
            {secondaryNav.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={navLink}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <form action="/shop" role="search" className="relative hidden md:block">
            <label htmlFor="header-search" className="sr-only">Search products</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="header-search"
              name="q"
              type="search"
              placeholder="Search"
              className="min-h-11 w-40 rounded-md border border-line bg-paper pl-9 pr-3 text-sm transition-[width,border-color] duration-200 focus:w-56 focus:border-ink focus:outline-none"
            />
          </form>
          <HeaderActions />
        </div>
      </Container>
    </header>
  );
}
