import "server-only";
import type { StoreProduct } from "./types";
import { calculateShipping } from "./printify";
import snapshot from "./shipping-snapshot.json";

// Standard shipping for ONE item, in USD, per variant id (as a string).
// US/CA come from the same Printify call checkout uses, so they match what is
// charged. The snapshot (Printify export of 2026-12-01) is only a fallback
// when Printify can't be reached, and tells us which products price shipping
// per variant.
export type ShippingQuotes = Record<string, { US: number; CA: number }>;
type Pair = { US: number; CA: number };

type Snapshot = Record<string, [number, number] | Record<string, [number, number]>>;
const SNAP = snapshot as unknown as Snapshot;

const TTL_MS = 6 * 60 * 60 * 1000;
const FAIL_TTL_MS = 60 * 1000; // retry a failed quote after a minute
const cache = new Map<string, { at: number; ttl: number; q: Pair | null }>();

async function quote(product: StoreProduct, variantId: number): Promise<Pair | null> {
  const key = `${product.id}:${variantId}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.q;
  let q: Pair | null = null;
  try {
    const item = [{ productId: product.id, variantId, quantity: 1 }];
    const [us, ca] = await Promise.all([
      calculateShipping(item, "US"),
      calculateShipping(item, "CA"),
    ]);
    q = { US: us / 100, CA: ca / 100 };
  } catch {
    q = null;
  }
  cache.set(key, { at: Date.now(), ttl: q ? TTL_MS : FAIL_TTL_MS, q });
  return q;
}

function fromSnapshot(productId: string, variantId: number): Pair | null {
  const known = SNAP[productId];
  const pair = Array.isArray(known) ? known : known?.[String(variantId)];
  return pair ? { US: pair[0], CA: pair[1] } : null;
}

export async function getShippingQuotes(product: StoreProduct): Promise<ShippingQuotes | null> {
  const perVariant = !!SNAP[product.id] && !Array.isArray(SNAP[product.id]);
  const first = product.variants.find((v) => v.available) ?? product.variants[0];
  if (!first) return null;

  // One live quote per product, or one per variant where shipping differs by variant.
  const shared = perVariant ? null : await quote(product, first.id);
  const out: ShippingQuotes = {};
  for (const v of product.variants) {
    const q = shared ?? (perVariant ? await quote(product, v.id) : null) ?? fromSnapshot(product.id, v.id);
    if (q) out[String(v.id)] = q;
  }
  return Object.keys(out).length ? out : null;
}
