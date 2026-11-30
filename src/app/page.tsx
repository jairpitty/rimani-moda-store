import Image from "next/image";
import { getProducts } from "@/lib/printify";
import { ProductCard } from "@/components/ProductCard";
import type { StoreProduct } from "@/lib/types";

// Re-check the Printify catalog periodically rather than only at deploy time,
// so new products, price changes, and sold-out variants show up on their own.
export const revalidate = 60;

const DEVOTIONAL_MATCH = /elegu|yemay|chang[oó]|shango|orisha|oshun|obatala/i;
const HERITAGE_MATCH =
  /panam[aá]|m[eé]xico|brasil|brazil|argentin|heritage|bandera|flag/i;

function splitCatalog(products: StoreProduct[]) {
  const devotional = products.filter((p) => DEVOTIONAL_MATCH.test(p.title));
  const heritage = products.filter(
    (p) => HERITAGE_MATCH.test(p.title) && !devotional.includes(p)
  );
  return { devotional, heritage };
}

function CategoryRow({
  id,
  label,
  blurb,
  products,
}: {
  id: string;
  label: string;
  blurb: string;
  products: StoreProduct[];
}) {
  if (products.length === 0) return null;
  return (
    <section id={id} className="container-page py-12 sm:py-16">
      <div className="mb-8 flex flex-col gap-1 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <h2
          className="text-2xl tracking-tight sm:text-3xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {label}
        </h2>
        <p className="max-w-sm text-sm text-muted">{blurb}</p>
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
  let products: Awaited<ReturnType<typeof getProducts>> = [];
  let error: string | null = null;

  try {
    products = await getProducts();
  } catch (err) {
    console.error("Failed to load Printify products:", err);
    error =
      "We couldn't load the catalog right now. Refresh in a moment, or check back soon.";
  }

  const { devotional, heritage } = splitCatalog(products);
  const bannerProduct = products[0];

  return (
    <div>
      <section className="relative flex h-[480px] items-end overflow-hidden bg-ink-soft sm:h-[560px]">
        {bannerProduct?.image && (
          <Image
            src={bannerProduct.image}
            alt=""
            fill
            sizes="100vw"
            priority
            className="object-cover opacity-70"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-soft via-ink-soft/20 to-transparent" />
        <div className="container-page relative z-10 pb-12 sm:pb-16">
          <Image
            src="/crown-mark.png"
            alt=""
            width={314}
            height={184}
            className="mb-4 h-9 w-auto brightness-0 invert"
          />
          <h1
            className="max-w-3xl text-5xl leading-[0.95] text-background sm:text-7xl lg:text-8xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            YOUR HERITAGE.
            <br />
            YOUR CROWN.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-background/85">
            Streetwear, devotional pieces, and heritage tees for people who
            wear where they come from — made to order, one piece at a time.
          </p>
          <a
            href="#shop"
            className="mt-7 inline-flex items-center gap-2 border-2 border-background bg-background px-7 py-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-transparent hover:text-background"
          >
            Shop the collection
          </a>
        </div>
      </section>

      <CategoryRow
        id="heritage"
        label="Heritage"
        blurb="Flags and pride pieces for Panamá, México, Brasil, Argentina, and beyond."
        products={heritage}
      />

      <CategoryRow
        id="devotional"
        label="Devotional"
        blurb="Orisha-inspired apparel — Elegua, Yemayá, Changó, and more."
        products={devotional}
      />

      <section id="shop" className="container-page py-14 sm:py-20">
        <div className="mb-10 flex items-end justify-between border-b border-border pb-4">
          <h2
            className="text-3xl tracking-tight sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Shop all
          </h2>
          <span className="text-sm text-muted">
            {products.length} {products.length === 1 ? "piece" : "pieces"}
          </span>
        </div>

        {error && (
          <p className="border border-border bg-surface p-6 text-sm text-muted">
            {error}
          </p>
        )}

        {!error && products.length === 0 && (
          <p className="border border-border bg-surface p-6 text-sm text-muted">
            No products published yet.
          </p>
        )}

        {products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
