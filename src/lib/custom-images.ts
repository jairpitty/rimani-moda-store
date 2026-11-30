// Custom hero photography, keyed by the Printify product ID (permanent —
// does not change if the title or variants change). When a product has an
// entry here, its hero image (product card + top of the product page
// gallery) uses this file instead of the generic Printify mockup. The
// original Printify images are never deleted — they stay in the gallery
// for additional views and color variants, this just becomes image #1.
//
// Drop the image file in /public/product-photos/ and add a line below.
// Printify re-syncing the catalog never touches this file or that folder.
//
// Find a product's ID: open it on the live site, the URL/handle ends in
// the product's Printify id suffix, or check the Printify dashboard.
export const CUSTOM_HERO_IMAGES: Record<string, string> = {
  // "6821f3a1b2c3d4e5f6a7b8c9": "/product-photos/after-dark.webp",
};

export function getCustomHeroImage(productId: string): string | null {
  return CUSTOM_HERO_IMAGES[productId] || null;
}
