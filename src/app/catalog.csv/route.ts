import { getProducts } from "@/lib/printify";
import { CATEGORIES } from "@/lib/categories";
import { salePrice } from "@/lib/pricing";

// Product feed for Pinterest (also opens in Excel / Google Sheets).
// One row per product: id, title, description, link, image_link, price.
// Built live from the same catalog as the storefront, so prices and photos
// always match the site. Price is the lowest variant price ("from" price).
export const revalidate = 3600;

const BASE = "https://rimanimoda.net";

const COLUMNS = [
  "id",
  "title",
  "description",
  "link",
  "image_link",
  "price",
  "availability",
  "condition",
  "brand",
  "product_type",
] as const;

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET() {
  const products = await getProducts();

  const rows = products.map((p) => {
    const image = p.image.startsWith("http") ? p.image : `${BASE}${p.image}`;
    const category = CATEGORIES.find(
      (c) => c.match && c.match.test(p.title) && !(c.exclude && c.exclude.test(p.title))
    );
    const inStock = p.variants.some((v) => v.available);
    const record: Record<(typeof COLUMNS)[number], string> = {
      id: p.id,
      title: plainText(p.title).slice(0, 100),
      description: (plainText(p.description) || plainText(p.title)).slice(0, 500),
      link: `${BASE}/products/${p.handle}`,
      image_link: image,
      price: `${(salePrice(p.minPrice) / 100).toFixed(2)} USD`,
      availability: inStock ? "in stock" : "out of stock",
      condition: "new",
      brand: "Rimani Moda",
      product_type: category?.label ?? "Apparel",
    };
    return COLUMNS.map((c) => csvCell(record[c])).join(",");
  });

  // BOM so Excel reads accents (Panamá, Eleguá) correctly.
  const body = "﻿" + [COLUMNS.join(","), ...rows].join("\r\n") + "\r\n";

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "X-Robots-Tag": "noindex",
      "Content-Disposition": 'inline; filename="rimani-moda-pinterest-catalog.csv"',
    },
  });
}
