import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductByHandle, getProducts } from "@/lib/printify";
import { ProductDetail } from "@/components/ProductDetail";
import { salePrice } from "@/lib/pricing";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const products = await getProducts();
    return products.map((p) => ({ handle: p.handle }));
  } catch {
    return [];
  }
}

export async function generateMetadata(
  props: PageProps<"/products/[handle]">
): Promise<Metadata> {
  const { handle } = await props.params;
  const product = await getProductByHandle(handle).catch(() => null);
  if (!product) return {};
  return {
    title: product.title,
    description: product.description.replace(/<[^>]*>/g, " ").slice(0, 160),
    alternates: { canonical: `/products/${product.handle}` },
    openGraph: product.image ? { images: [product.image] } : undefined,
  };
}

export default async function ProductPage(
  props: PageProps<"/products/[handle]">
) {
  const { handle } = await props.params;
  const product = await getProductByHandle(handle).catch(() => null);

  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description.replace(/<[^>]*>/g, " ").trim(),
    image: product.images.length ? product.images : [product.image],
    brand: { "@type": "Brand", name: "Rimani Moda" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: (salePrice(product.minPrice) / 100).toFixed(2),
      highPrice: (salePrice(product.maxPrice) / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `https://rimanimoda.net/products/${product.handle}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail product={product} />
    </>
  );
}
