import { notFound } from "next/navigation";
import { getProducts } from "@/lib/printify";
import { CATEGORIES, getCategory, productsForCategory } from "@/lib/categories";
import { CollectionGrid } from "@/components/CollectionGrid";

export const revalidate = 60;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  let products: Awaited<ReturnType<typeof getProducts>> = [];
  try {
    products = await getProducts();
  } catch (err) {
    console.error("Failed to load Printify products:", err);
  }

  const items = productsForCategory(slug, products);

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mb-10">
        <h1 className="text-3xl tracking-tight sm:text-4xl">{category.label}</h1>
      </div>
      <CollectionGrid slug={slug} products={items} />
    </div>
  );
}
