import Image from "next/image";
import Link from "next/link";
import { getProducts } from "@/lib/printify";
import { ProductCard } from "@/components/ProductCard";
import { EmailSignupSection } from "@/components/EmailSignupSection";
import { CATEGORIES, inCategory, productsForCategory, sortByNewest } from "@/lib/categories";
import { getCustomHeroImage } from "@/lib/custom-images";
import type { StoreProduct } from "@/lib/types";

export const revalidate = 60;

function ProductRow({
  title,
  subtitle,
  href,
  products,
}: {
  title: string;
  subtitle?: string;
  href: string;
  products: StoreProduct[];
}) {
  if (products.length === 0) return null;
  return (
    <section className="container-page py-12 sm:py-16">
      <div className="mb-8 flex flex-col gap-1 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl tracking-tight sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 max-w-sm text-sm text-muted">{subtitle}</p>}
        </div>
        <Link href={href} className="text-sm font-medium underline-offset-4 hover:underline">
          Shop all
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  let products: StoreProduct[] = [];
  let error: string | null = null;

  try {
    products = await getProducts();
  } catch (err) {
    console.error("Failed to load Printify products:", err);
    error =
      "We couldn't load the catalog right now. Refresh in a moment, or check back soon.";
  }

  const newArrivals = sortByNewest(products).slice(0, 8);
  const heritage = productsForCategory("heritage", products);
  const spiritual = productsForCategory("spiritual", products);
  const gamingGear = productsForCategory("gaming-gear", products);
  const fuego = productsForCategory("fuego-activewear", products);
  const holiday = productsForCategory("holiday", products);
  const bestSellers = sortByNewest(products).slice(-8).reverse();

  // One representative product image per nav category, for the visual
  // collection tiles — falls back to nothing (tile still links out) if a
  // category has no catalog matches yet.
  //
  // A product can match more than one category (e.g. "Rimani Fuego |
  // Magenta Sports Bra" matches both Women and Fuego Activewear). Letting a
  // broad category (Women, Men) use a product that's also the specific
  // match for a narrower category (Fuego Activewear, Gaming Gear) makes the
  // broad tile look like a near-duplicate of the narrow one — same model,
  // same shoot — even when the exact image file differs. So for Women/Men,
  // prefer a candidate that's *exclusive* to that category (no other
  // category also claims it) before falling back to a shared one. Within
  // whichever pool is used, prefer a product with a real custom hero photo
  // (an actual distinct person, see custom-images.ts) over a generic
  // mockup render, and always skip an image already used by an earlier tile.
  const otherCategorySlugs = (c: (typeof CATEGORIES)[number]) =>
    CATEGORIES.filter((other) => other.slug !== c.slug && other.slug !== "new-arrivals");

  const usedTileImages = new Set<string>();
  const tileImages = Object.fromEntries(
    CATEGORIES.map((c) => {
      const candidates = productsForCategory(c.slug, products);
      const others = otherCategorySlugs(c);
      const exclusive = candidates.filter(
        (p) => !others.some((o) => inCategory(o, p))
      );

      const pools = [exclusive, candidates];
      let pick: StoreProduct | undefined;
      for (const pool of pools) {
        const unused = pool.filter((p) => p.image && !usedTileImages.has(p.image));
        pick = unused.find((p) => getCustomHeroImage(p.id)) || unused[0];
        if (pick) break;
      }
      pick = pick || candidates[0];

      if (pick?.image) usedTileImages.add(pick.image);
      return [c.slug, pick?.image || ""];
    })
  );

  return (
    <div>
      {/* Full-width editorial campaign */}
      <section className="relative flex h-[460px] items-center overflow-hidden bg-ink-soft sm:h-[560px] lg:h-[640px]">
        <Image
          src="/hero/homepage-banner.png"
          alt=""
          fill
          sizes="100vw"
          priority
          className="object-cover object-[32%_center] sm:object-center"
        />
        {/* Darkens the left third a touch more on small screens, where the
            built-in gradient in the source photo gets cropped tighter. */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/10 to-transparent sm:from-black/35" />
        <div className="relative z-10 w-full pl-6 sm:pl-10 lg:pl-16">
          <div className="max-w-xs sm:max-w-sm">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-background/80">
              Rimani Moda
            </p>
            <h1 className="text-3xl font-bold uppercase leading-[1.05] tracking-tight text-background sm:text-5xl">
              This is your culture
            </h1>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-background/85 sm:text-base">
              Original streetwear made for the culture — new drops, made to
              order, every season.
            </p>
            <Link
              href="/collections/new-arrivals"
              className="mt-7 inline-flex items-center gap-2 bg-background px-7 py-3.5 text-sm font-medium text-foreground transition-opacity hover:opacity-85"
            >
              Shop New Arrivals
            </Link>
          </div>
        </div>
      </section>

      {/* Visual collection navigation */}
      <section className="container-page py-14 sm:py-20">
        <h2 className="mb-8 text-2xl tracking-tight sm:text-3xl">Shop by collection</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CATEGORIES.filter((c) => c.slug !== "new-arrivals").map((c) => (
            <Link key={c.slug} href={`/collections/${c.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-surface">
                {tileImages[c.slug] && (
                  <Image
                    src={tileImages[c.slug]}
                    alt={c.label}
                    fill
                    sizes="(min-width: 640px) 25vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              <p className="mt-3 text-sm font-medium">{c.label}</p>
            </Link>
          ))}
        </div>
      </section>

      {error && (
        <p className="container-page border border-border bg-surface p-6 text-sm text-muted">
          {error}
        </p>
      )}

      <ProductRow
        title="New arrivals"
        subtitle="The latest pieces, fresh to the catalog."
        href="/collections/new-arrivals"
        products={newArrivals}
      />

      <ProductRow
        title="Heritage"
        subtitle="Flags, pride, and devotional pieces for Panamá, México, Brasil, Argentina, and beyond."
        href="/collections/heritage"
        products={heritage}
      />

      <ProductRow
        title="Fuego Activewear"
        subtitle="Performance pieces built for movement."
        href="/collections/fuego-activewear"
        products={fuego}
      />

      <ProductRow
        title="Best sellers"
        subtitle="Customer favorites, worn on repeat."
        href="/collections/new-arrivals"
        products={bestSellers}
      />

      {/* Seasonal campaign banner */}
      {holiday.length > 0 && (
        <section className="relative overflow-hidden bg-ink-soft">
          <div className="container-page flex flex-col items-start gap-4 py-16 text-background sm:py-20">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-background/70">
              Limited time
            </p>
            <h2 className="text-3xl tracking-tight sm:text-4xl">The Holiday Edit</h2>
            <p className="max-w-md text-sm text-background/80">
              Festive pieces made to order — in time for the season, not a
              moment after.
            </p>
            <Link
              href="/collections/holiday"
              className="mt-2 inline-flex items-center gap-2 bg-background px-6 py-3 text-sm font-medium text-foreground transition-opacity hover:opacity-85"
            >
              Shop the Holiday Edit
            </Link>
          </div>
        </section>
      )}

      {gamingGear.length > 0 && (
        <ProductRow
          title="Gaming Gear"
          subtitle="Bold, graphic pieces for after hours."
          href="/collections/gaming-gear"
          products={gamingGear}
        />
      )}

      {spiritual.length > 0 && (
        <ProductRow
          title="Spiritual"
          subtitle="Devotional pieces for Ifá, the Orishas, and the tradition."
          href="/collections/spiritual"
          products={spiritual}
        />
      )}

      <EmailSignupSection />
    </div>
  );
}
