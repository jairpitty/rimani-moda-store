import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/printify";
import { CATEGORIES } from "@/lib/categories";

export const revalidate = 3600;

const BASE = "https://rimanimoda.net";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/returns`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    ...CATEGORIES.map((c) => ({
      url: `${BASE}/collections/${c.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];

  try {
    const products = await getProducts();
    return [
      ...pages,
      ...products.map((p) => ({
        url: `${BASE}/products/${p.handle}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ];
  } catch {
    return pages;
  }
}
