import "server-only";
import type {
  PrintifyProduct,
  PrintifyProductsResponse,
  StoreProduct,
} from "./types";
import { getCustomHeroImage } from "./custom-images";
import { remoteStateForZip } from "./territory";

const API_BASE = "https://api.printify.com/v1";
const SHOP_ID = process.env.PRINTIFY_SHOP_ID || "5074343";

function authHeaders() {
  const token = process.env.PRINTIFY_API_TOKEN;
  if (!token) {
    throw new Error(
      "PRINTIFY_API_TOKEN is not set. Add it in Vercel project settings."
    );
  }
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

function slugify(title: string, id: string) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base}-${id.slice(-6)}`;
}

function toStoreProduct(p: PrintifyProduct): StoreProduct {
  const enabled = p.variants.filter((v) => v.is_enabled);
  const prices = (enabled.length ? enabled : p.variants).map((v) => v.price);
  const printifyImages = p.images
    .slice()
    .sort((a, b) => Number(b.is_default) - Number(a.is_default))
    .map((img) => img.src);

  // A custom hero photo (real model shot) becomes image #1 for the card and
  // product-page gallery. The original Printify renders are kept right
  // behind it — never dropped — so color variants and extra angles still
  // show. Never leave a product with no image at all: if a custom photo is
  // configured but the Printify fetch had none, fall back to the verified
  // Printify image instead of a broken file reference.
  const customHero = getCustomHeroImage(p.id);
  const images = customHero
    ? [customHero, ...printifyImages]
    : printifyImages;

  return {
    id: p.id,
    handle: slugify(p.title, p.id),
    title: p.title,
    description: p.description || "",
    image: images[0] || printifyImages[0] || "",
    images,
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    options: p.options || [],
    variants: p.variants
      .filter((v) => v.is_enabled)
      .map((v) => ({
        id: v.id,
        title: v.title,
        price: v.price,
        available: v.is_available,
        optionIds: [],
      })),
  };
}

// Printify variants carry their option value ids implicitly via product.variants[].id
// matched against options[].values via the product-level variant list order from the API.
// We recover them by cross-referencing the raw product's variants (which include this
// mapping as parallel option arrays in some API versions); if absent we fall back to
// parsing the variant title (e.g. "Black / M").
function attachOptionIds(p: PrintifyProduct, store: StoreProduct): StoreProduct {
  const valueByTitle = new Map<string, number>();
  for (const opt of p.options) {
    for (const val of opt.values) {
      valueByTitle.set(val.title.toLowerCase(), val.id);
    }
  }
  store.variants = store.variants.map((v) => {
    const parts = v.title.split("/").map((s) => s.trim().toLowerCase());
    const optionIds = parts
      .map((part) => valueByTitle.get(part))
      .filter((id): id is number => typeof id === "number");
    return { ...v, optionIds };
  });
  return store;
}

let cachedProducts: { data: StoreProduct[]; fetchedAt: number } | null = null;
const CACHE_MS = 60_000;

export async function getProducts(): Promise<StoreProduct[]> {
  if (cachedProducts && Date.now() - cachedProducts.fetchedAt < CACHE_MS) {
    return cachedProducts.data;
  }

  // Printify paginates at 50 products per page. The catalog has grown past
  // that, so a single-page fetch silently drops anything past #50 (e.g. an
  // accessory product added later never reaching the storefront at all).
  // Walk every page the shop reports until last_page is covered.
  const allData: PrintifyProductsResponse["data"] = [];
  let page = 1;
  let lastPage = 1;
  do {
    const res = await fetch(
      `${API_BASE}/shops/${SHOP_ID}/products.json?limit=50&page=${page}`,
      {
        headers: authHeaders(),
        next: { revalidate: 60 },
      }
    );

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(
        `Printify products fetch failed: ${res.status} ${res.statusText} ${body}`.trim()
      );
    }

    const json: PrintifyProductsResponse = await res.json();
    allData.push(...json.data);
    lastPage = json.last_page || 1;
    page += 1;
  } while (page <= lastPage);

  const visible = allData.filter((p) => p.visible && !p.is_locked);
  const products = visible.map((p) => attachOptionIds(p, toStoreProduct(p)));

  cachedProducts = { data: products, fetchedAt: Date.now() };
  return products;
}

export async function getProductByHandle(
  handle: string
): Promise<StoreProduct | null> {
  const products = await getProducts();
  return products.find((p) => p.handle === handle) || null;
}

export async function getRawProduct(id: string): Promise<PrintifyProduct> {
  const res = await fetch(`${API_BASE}/shops/${SHOP_ID}/products/${id}.json`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Printify product fetch failed: ${res.status}`);
  }
  return res.json();
}

export interface PrintifyOrderLineItem {
  product_id: string;
  variant_id: number;
  quantity: number;
}

export interface PrintifyAddress {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  country: string;
  region?: string;
  address1: string;
  address2?: string;
  city: string;
  zip: string;
}

export async function submitOrder(params: {
  externalId: string;
  lineItems: PrintifyOrderLineItem[];
  address: PrintifyAddress;
}): Promise<{ id: string }> {
  const res = await fetch(`${API_BASE}/shops/${SHOP_ID}/orders.json`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      external_id: params.externalId,
      label: params.externalId,
      line_items: params.lineItems,
      shipping_method: 1,
      send_shipping_notification: true,
      address_to: params.address,
    }),
    // A timeout leaves the outcome unknown; the next webhook retry verifies
    // with Printify before submitting again, so this cannot duplicate.
    signal: AbortSignal.timeout(25_000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Printify order submission failed: ${res.status} ${body}`);
  }

  return res.json();
}

// Printify's own shipping cost for a cart, in cents (Standard method — the
// same method submitOrder() uses). Printify prices per print provider and
// per destination, so we ask it instead of guessing a flat rate.
export async function calculateShipping(
  items: { productId: string; variantId: number; quantity: number }[],
  country: "US" | "CA",
  zip?: string
): Promise<number> {
  // Alaska/Hawaii are quoted with the customer's real ZIP; everywhere else
  // keeps the fixed Houston / Toronto quote address.
  const remote = country === "US" ? remoteStateForZip(zip) : null;
  const res = await fetch(`${API_BASE}/shops/${SHOP_ID}/orders/shipping.json`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      line_items: items.map((i) => ({
        product_id: i.productId,
        variant_id: i.variantId,
        quantity: i.quantity,
      })),
      address_to: {
        first_name: "Rimani",
        last_name: "Customer",
        // Some print providers reject quotes without a phone number.
        phone: "5555550100",
        country,
        region: remote ?? (country === "US" ? "TX" : "ON"),
        address1: "1 Main St",
        city: remote
          ? remote === "HI"
            ? "Honolulu"
            : "Anchorage"
          : country === "US"
            ? "Houston"
            : "Toronto",
        zip: remote
          ? (zip || "").replace(/\D/g, "").slice(0, 5)
          : country === "US"
            ? "77002"
            : "M5V 2T6",
      },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Printify shipping calc failed: ${res.status} ${body}`);
  }

  const json = (await res.json()) as { standard?: number };
  if (typeof json.standard !== "number" || json.standard < 0) {
    throw new Error(`Printify shipping calc returned no standard rate: ${JSON.stringify(json)}`);
  }
  return json.standard;
}

// Looks for an existing Printify order created for this Stripe session
// (we send the session ID as external_id). Used to stop a repeated Stripe
// webhook from creating a second order. Returns null if none is found.
export type OrderLookup =
  | { status: "found"; id: string }
  | { status: "not_found" } // definitive: the whole relevant history was checked
  | { status: "uncertain"; reason: string }; // could not prove either way

const LOOKUP_MAX_PAGES = 10; // 500 most recent orders
const LOOKUP_ATTEMPTS = 3;

async function lookupOnce(
  externalId: string,
  sessionCreatedMs: number | null
): Promise<OrderLookup> {
  for (let page = 1; page <= LOOKUP_MAX_PAGES; page++) {
    const res = await fetch(
      `${API_BASE}/shops/${SHOP_ID}/orders.json?limit=50&page=${page}`,
      { headers: authHeaders(), cache: "no-store", signal: AbortSignal.timeout(10_000) }
    );
    if (!res.ok) {
      return { status: "uncertain", reason: `Printify order lookup returned ${res.status}` };
    }
    const json = (await res.json()) as {
      data?: { id: string; external_id?: string; created_at?: string }[];
      last_page?: number;
    };
    if (!Array.isArray(json.data)) {
      return { status: "uncertain", reason: "Printify order lookup returned an unexpected response" };
    }
    const hit = json.data.find((o) => o.external_id === externalId);
    if (hit) return { status: "found", id: hit.id };

    // Whole list exhausted: definitive.
    if (!json.last_page || page >= json.last_page) return { status: "not_found" };

    // Newest-first list: once we are past the time the checkout was created,
    // an order for this session cannot exist further down. Only trusted when
    // the page is verifiably sorted newest-first.
    const times = json.data
      .map((o) => (o.created_at ? Date.parse(o.created_at) : NaN))
      .filter((t) => !Number.isNaN(t));
    if (sessionCreatedMs && times.length === json.data.length && times.length > 1) {
      const sortedNewestFirst = times.every((t, i) => i === 0 || times[i - 1] >= t);
      const oldest = times[times.length - 1];
      if (sortedNewestFirst && oldest < sessionCreatedMs - 60 * 60 * 1000) {
        return { status: "not_found" };
      }
    }
  }
  return { status: "uncertain", reason: `Order not found in the ${LOOKUP_MAX_PAGES * 50} most recent Printify orders; could not check further back` };
}

// Fails closed: any error, odd response or incomplete scan is "uncertain",
// never "not_found". Retries with a short pause before giving up.
export async function verifyOrderByExternalId(
  externalId: string,
  sessionCreatedMs: number | null
): Promise<OrderLookup> {
  let last: OrderLookup = { status: "uncertain", reason: "not attempted" };
  for (let attempt = 1; attempt <= LOOKUP_ATTEMPTS; attempt++) {
    try {
      last = await lookupOnce(externalId, sessionCreatedMs);
    } catch (err) {
      last = { status: "uncertain", reason: `Printify order lookup failed: ${String(err).slice(0, 150)}` };
    }
    if (last.status !== "uncertain") return last;
    if (attempt < LOOKUP_ATTEMPTS) await new Promise((r) => setTimeout(r, attempt * 1500));
  }
  return last;
}
