import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/store/product-card";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductPurchase } from "@/components/store/product-purchase";
import { ReviewForm } from "@/components/store/review-form";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { Price } from "@/components/ui/price";
import { site } from "@/config/site";
import { getCategory, getProduct, getProducts, getRelated, getReviews } from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.summary} ${(p.price / 100).toFixed(0)} ₾, delivered across Georgia.`,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", title: p.name, description: p.summary, images: p.images.map((i) => ({ url: i.url, alt: i.alt })) },
  };
}

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span aria-label={`${value.toFixed(1)} out of 5 stars`} className="tracking-[0.15em] text-accent-strong">
      {"★".repeat(full)}{"☆".repeat(5 - full)}
    </span>
  );
}

async function ProductContent({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const [category, related, reviews] = await Promise.all([getCategory(product.category), getRelated(product), getReviews(product.id)]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    sku: product.id,
    brand: { "@type": "Brand", name: site.name },
    offers: {
      "@type": "Offer",
      url: `${site.url}/product/${product.slug}`,
      priceCurrency: "GEL",
      price: (product.price / 100).toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    // Demo reviews are left out of structured data: search engines only get real ones.
    ...(product.rating && reviews.some((r) => !r.demo)
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating.toFixed(1), reviewCount: reviews.filter((r) => !r.demo).length } }
      : {}),
  };

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Container className="pt-8">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/" className="hover:text-ink">Home</Link> /</li>
            <li><Link href="/shop" className="hover:text-ink">Shop</Link> /</li>
            {category && <li><Link href={`/shop/${category.slug}`} className="hover:text-ink">{category.name}</Link> /</li>}
            <li aria-current="page" className="text-ink">{product.name}</li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />
          <div className="lg:sticky lg:top-32 lg:self-start">
            {product.compareAt && product.compareAt > product.price && <Badge tone="accent">Sale</Badge>}
            <h1 className="mt-3 text-4xl sm:text-5xl">{product.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Price amount={product.price} compareAt={product.compareAt} className="text-2xl" />
              {product.rating != null && (
                <a href="#reviews" className="text-sm text-muted hover:text-ink">
                  <Stars value={product.rating} /> {product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"}
                </a>
              )}
            </div>
            <p className="mt-6 text-lg leading-relaxed">{product.description}</p>
            <div className="mt-8 border-t border-line pt-8">
              <ProductPurchase product={product} />
            </div>
          </div>
        </div>
      </Container>

      <section aria-labelledby="specs-h" className="mt-24 border-t border-line py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <h2 id="specs-h" className="text-4xl">Specifications</h2>
          <dl className="divide-y divide-line border-y border-line">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[minmax(120px,1fr)_2fr] gap-4 py-4">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section id="reviews" aria-labelledby="reviews-h" className="scroll-mt-32 border-t border-line py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="reviews-h" className="text-4xl">Customer reviews</h2>
            {product.rating != null ? (
              <p className="mt-3 text-muted"><Stars value={product.rating} /> {product.rating.toFixed(1)} from {product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"}</p>
            ) : (
              <p className="mt-3 text-muted">No reviews yet.</p>
            )}
            <div className="mt-8">
              <ReviewForm productId={product.id} productSlug={product.slug} />
            </div>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {reviews.length === 0 && <li className="py-6 text-muted">Be the first to review the {product.name.toLowerCase()}.</li>}
            {reviews.map((r) => (
              <li key={r.id} className="py-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Stars value={r.rating} />
                  <h3 className="font-sans font-medium">{r.title}</h3>
                  {r.demo && <Badge tone="outline">Demo review</Badge>}
                </div>
                <p className="mt-2">{r.body}</p>
                <p className="mt-2 text-sm text-muted">{r.author}, {new Date(r.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="related-h" className="border-t border-line py-20">
        <Container>
          <h2 id="related-h" className="text-4xl">You may also like</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </Container>
      </section>
    </main>
  );
}

export default function ProductPage(props: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<main id="main" className="min-h-screen" />}>
      <ProductContent {...props} />
    </Suspense>
  );
}
