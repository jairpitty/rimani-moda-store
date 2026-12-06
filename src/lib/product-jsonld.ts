import type { StoreProduct } from "./types";
import { salePrice } from "./pricing";
import type { ShippingQuotes } from "./shipping-quotes";

const BASE = "https://rimanimoda.net";

// Google's merchant listings (free Shopping tab) need every purchasable item
// described with a single price: an Offer, not a price range. So each product
// is a ProductGroup and every variant (e.g. "Black / M") is its own Product
// with its own Offer. Prices come from salePrice(), the same function the
// storefront and checkout use, so the markup always matches what is charged.
// Delivery windows match the /returns page: made in 3-7 business days, then
// 2-5 in transit within the US and 10-30 to Canada.
function shippingDetails(q: { US: number; CA: number }) {
  const days = (min: number, max: number) => ({
    "@type": "QuantitativeValue", minValue: min, maxValue: max, unitCode: "DAY",
  });
  const to = (country: "US" | "CA", transit: [number, number]) => ({
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: q[country].toFixed(2), currency: "USD" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: country },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: days(3, 7),
      transitTime: days(transit[0], transit[1]),
    },
  });
  return [to("US", [2, 5]), to("CA", [10, 30])];
}

export function buildProductJsonLd(product: StoreProduct, quotes: ShippingQuotes | null = null) {
  const url = `${BASE}/products/${product.handle}`;
  const images = product.images.length ? product.images : [product.image];
  const description = product.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

  const variesBy: string[] = [];
  for (const o of product.options) {
    const n = o.name.toLowerCase();
    if (n.startsWith("color")) variesBy.push("https://schema.org/color");
    else if (n.startsWith("size")) variesBy.push("https://schema.org/size");
  }

  return {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    productGroupID: product.id,
    name: product.title,
    description: description || product.title,
    url,
    image: images,
    brand: { "@type": "Brand", name: "Rimani Moda" },
    ...(variesBy.length ? { variesBy } : {}),
    hasVariant: product.variants.map((v) => ({
      "@type": "Product",
      sku: `${product.id}-${v.id}`,
      name: `${product.title} - ${v.title}`,
      image: images[0],
      brand: { "@type": "Brand", name: "Rimani Moda" },
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "USD",
        price: (salePrice(v.price, product.id, v.title) / 100).toFixed(2),
        ...(quotes?.[String(v.id)] ? { shippingDetails: shippingDetails(quotes[String(v.id)]) } : {}),
        itemCondition: "https://schema.org/NewCondition",
        availability: v.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    })),
  };
}
