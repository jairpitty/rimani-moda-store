import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductByHandle, getProducts } from "@/lib/printify";
import { ProductDetail } from "@/components/ProductDetail";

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
    openGraph: product.image ? { images: [product.image] } : undefined,
  };
}

export default async function ProductPage(
  props: PageProps<"/products/[handle]">
) {
  const { handle } = await props.params;
  const product = await getProductByHandle(handle).catch(() => null);

  if (!product) notFound();

  return <ProductDetail product={product} />;
}
