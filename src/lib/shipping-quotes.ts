import "server-only";
import type { StoreProduct } from "./types";
import { calculateShipping } from "./printify";
import snapshot from "./shipping-snapshot.json";

// Standard shipping for ONE item, in USD, per variant id (as a string).
// US/CA match what checkout charges (Printify's Standard rate).
export type ShippingQuotes = Record<string, { US: number; CA: number }>;

type Snapshot = Record<string, [number, number] | Record<string, [number, number]>>;
const SNAP = snapshot as unknown as Snapshot;

// Products added after the snapshot (Printify export of 2026-12-01) are quoted
// live, once per product, and remembered for a few hours.
const LIVE_TTL_MS = 6 * 60 * 60 * 1000;
const liveCache = new Map<string, { at: number; q: { US: number; CA: number } | null }>();

async function liveQuote(product: StoreProduct) {
  const hit = liveCache.get(product.id);
  if (hit && Date.now() - hit.at < LIVE_TTL_MS) return hit.q;
  const v = product.variants.find((x) => x.available) ?? product.variants[0];
  let q: { US: number; CA: number } | null = null;
  if (v) {
    try {
      const item = [{ productId: product.id, variantId: v.id, quantity: 1 }];
      const [us, ca] = await Promise.all([
        calculateShipping(item, "US"),
        calculateShipping(item, "CA"),
      ]);
      q = { US: us / 100, CA: ca / 100 };
    } catch {
      q = null; // leave shipping out of the markup rather than guess
    }
  }
  // Remember a failure only briefly so a Printify hiccup doesn't hide shipping for hours.
  liveCache.set(product.id, { at: q ? Date.now() : Date.now() - LIVE_TTL_MS + 60_000, q });
  return q;
}

export async function getShippingQuotes(product: StoreProduct): Promise<ShippingQuotes | null> {
  const known = SNAP[product.id];
  const out: ShippingQuotes = {};
  if (known) {
    for (const v of product.variants) {
      const pair = Array.isArray(known) ? known : known[String(v.id)];
      if (pair) out[String(v.id)] = { US: pair[0], CA: pair[1] };
    }
    if (Object.keys(out).length === product.variants.length) return out;
  }
  const q = await liveQuote(product);
  if (!q) return Object.keys(out).length ? out : null;
  for (const v of product.variants) if (!out[String(v.id)]) out[String(v.id)] = q;
  return out;
}
