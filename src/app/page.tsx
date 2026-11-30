import { getProducts } from "@/lib/printify";
import { ProductCard } from "@/components/ProductCard";

// Re-check the Printify catalog periodically rather than only at deploy time,
// so new products, price changes, and sold-out variants show up on their own.
export const revalidate = 60;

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

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="container-page flex flex-col items-start gap-4 py-20 sm:py-28">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            New Arrivals
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            Wear what you build.
          </h1>
          <p className="max-w-md text-base text-muted">
            Original streetwear and apparel from Rimani Moda. Printed and
            shipped on demand, piece by piece.
          </p>
          <a
            href="#shop"
            className="mt-2 inline-flex items-center rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-85"
          >
            Shop all
          </a>
        </div>
      </section>

      <section id="shop" className="container-page py-14 sm:py-20">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Shop All</h2>
          <span className="text-sm text-muted">
            {products.length} {products.length === 1 ? "piece" : "pieces"}
          </span>
        </div>

        {error && (
          <p className="rounded-lg border border-border bg-surface p-6 text-sm text-muted">
            {error}
          </p>
        )}

        {!error && products.length === 0 && (
          <p className="rounded-lg border border-border bg-surface p-6 text-sm text-muted">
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
