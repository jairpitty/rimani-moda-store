import "server-only";
import { getProducts, calculateShipping } from "@/lib/printify";
import { salePrice } from "@/lib/pricing";
import type { CartLine } from "@/lib/types";

export type ShipCountry = "US" | "CA";

export function parseCountry(value: unknown): ShipCountry {
  return value === "CA" ? "CA" : "US";
}

export interface PricedLine extends CartLine {
  price: number; // cents, from the live catalog — never trusted from the browser
}

// Re-price every cart line from the live catalog so the amount charged can't
// be changed from the browser. Returns null if anything is unavailable.
export async function priceCart(lines: CartLine[]): Promise<PricedLine[] | null> {
  const products = await getProducts();
  const priced: PricedLine[] = [];
  for (const l of lines) {
    const qty = Math.floor(Number(l.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 50) return null;
    const product = products.find((p) => p.id === l.productId);
    const variant = product?.variants.find((v) => v.id === l.variantId);
    if (!product || !variant || !variant.available) return null;
    priced.push({
      ...l,
      quantity: qty,
      title: product.title,
      variantTitle: variant.title,
      price: salePrice(variant.price, product.id, variant.title),
    });
  }
  return priced;
}

export async function shippingForCart(
  lines: PricedLine[],
  country: ShipCountry,
  zip?: string
): Promise<number> {
  return calculateShipping(
    lines.map((l) => ({
      productId: l.productId,
      variantId: l.variantId,
      quantity: l.quantity,
    })),
    country,
    zip
  );
}
