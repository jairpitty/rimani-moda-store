// Storewide discount, applied at the price layer so what the customer
// sees is exactly what they're charged — no promo code to type, no risk
// of a code stacking with an already-discounted price.
// 0 = regular pricing (Cyber Monday 30% off ended Nov 30, 2026).
export const DISCOUNT_RATE = 0;

export function salePrice(listCents: number): number {
  return Math.round(listCents * (1 - DISCOUNT_RATE));
}
