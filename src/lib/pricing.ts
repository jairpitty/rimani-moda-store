import { PRODUCT_PROMO_LIMIT } from "@/lib/promo-limits";

// Storewide discount, applied at the price layer so what the customer
// sees is exactly what they're charged. There are no promo codes (Stripe
// Checkout has promotion codes switched off), so nothing can stack.
// 0 = regular pricing (Cyber Monday 30% off ended Nov 30, 2026).
export const DISCOUNT_RATE = 0;

// Single-piece Bunny Heart Ornaments never go on promotion: at $5.47 they
// earn about $1.50 a sale.
const ORNAMENT_PRODUCT_ID = "6b0d0a8eb3c3ae860903d923";
const SINGLE_PIECE = /\b1 pc\b/i;

export function isPromoExcluded(productId: string, variantTitle?: string): boolean {
  return productId === ORNAMENT_PRODUCT_ID && SINGLE_PIECE.test(variantTitle ?? "");
}

// The discount that actually applies to a variant: the storewide rate, capped
// by that product's limit (set from its lowest-margin variant, see
// scripts/gen-promo-limits.py). Unknown products get no discount.
export function effectiveDiscount(productId: string, variantTitle?: string): number {
  if (isPromoExcluded(productId, variantTitle)) return 0;
  const limit = PRODUCT_PROMO_LIMIT[productId] ?? 0;
  return Math.max(0, Math.min(DISCOUNT_RATE, limit));
}

// Rounds the sale price UP so the discount can never exceed the limit.
export function salePrice(listCents: number, productId: string, variantTitle?: string): number {
  return Math.ceil(listCents * (1 - effectiveDiscount(productId, variantTitle)) - 1e-9);
}

interface PricedVariant { title: string; price: number; available?: boolean }

// Lowest / highest sale price across a product's variants (each variant has
// its own discount rule).
export function saleRange(product: { id: string; variants: PricedVariant[]; minPrice: number; maxPrice: number }) {
  const prices = product.variants.map((v) => salePrice(v.price, product.id, v.title));
  if (prices.length === 0) {
    return { min: salePrice(product.minPrice, product.id), max: salePrice(product.maxPrice, product.id) };
  }
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

// Largest discount any variant of the product gets (for the "% off" badge).
export function productDiscount(product: { id: string; variants: PricedVariant[] }): number {
  return Math.max(0, ...product.variants.map((v) => effectiveDiscount(product.id, v.title)));
}
