import { getProducts } from "@/lib/printify";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 60;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  let products: Awaited<ReturnType<typeof getProducts>> = [];
  try {
    products = await getProducts();
  } catch (err) {
    console.error("Failed to load Printify products:", err);
  }

  const query = q.trim().toLowerCase();
  const results = query
    ? products.filter((p) => p.title.toLowerCase().includes(query))
    : [];

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-2xl tracking-tight sm:text-3xl">
        {q ? `Results for “${q}”` : "Search"}
      </h1>
      <p className="mt-2 text-sm text-muted">
        {q
          ? `${results.length} ${results.length === 1 ? "piece" : "pieces"} found`
          : "Use the search icon in the header to look up a piece by name."}
      </p>

      {q && results.length === 0 && (
        <p className="mt-10 text-sm text-muted">
          Nothing matched that search. Try a shorter word or browse a
          collection from the header.
        </p>
      )}

      {results.length > 0 && (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
