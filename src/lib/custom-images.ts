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
  // Teacher Christmas Sweatshirt | Festive Classroom Apparel
  "6b0a51de39cf00423f0a8886": "/product-photos/teacher-claus-sweatshirt.png",
  // Elf-Sized Christmas Humor Sweatshirt, Short Person Apparel
  "6b0a51411a751bd34c077b28": "/product-photos/elf-sized-sweatshirt.png",
  // Rimani Fuego | Magenta Sports Bra
  "6afd2558407fa5bff003516a": "/product-photos/fuego-sports-bra.png",
  // Rimani Fuego | Magenta Yoga Shorts
  "6afd255c7129c722fc0667d3": "/product-photos/fuego-yoga-shorts.png",
  // Rimani Moda After Dark Graphic Hoodie
  "6b02eec53f99c5f8050642fe": "/product-photos/after-dark-hoodie.png",
};

export function getCustomHeroImage(productId: string): string | null {
  return CUSTOM_HERO_IMAGES[productId] || null;
}
