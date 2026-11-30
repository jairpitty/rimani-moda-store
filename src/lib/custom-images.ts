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
  // Rimani Moda | PANAMÁ 03 Baseball Raglan Tee
  "6ada56c2aa48de9ca70f9028": "/product-photos/panama-03-raglan-tee.png",
  // Rimani Moda | Harpy Eagle Mola Tee
  "6ad832d81cda8265bc0129fa": "/product-photos/harpy-eagle-mola-tee.png",
  // Rimani Moda | Día de la Bandera Kids Tee
  "6ad832771cda8265bc01299d": "/product-photos/dia-de-la-bandera-kids-tee.png",
  // Argentina GOAT 10 Fan Jersey | Rimani Moda
  "6a4877c4238fda116e06bac4": "/product-photos/argentina-goat-10-jersey.png",
  // Yemaya Graphic Sweatshirt – "Destino 10" Spiritual Ocean Crewneck
  "6a12628fcec122dd1c0a0877": "/product-photos/yemaya-destino-10-sweatshirt.png",
  // Bella Fuego | Flame Skater Dress — Rimani Moda
  "6ae6cce2bdc68f81c20f1d3d": "/product-photos/flame-skater-dress.png",
  // Bella Fuego | Fire & Water One-Piece Swimsuit — Rimani Moda
  "6ae6cc51bdc68f81c20f1cd6": "/product-photos/fire-water-swimsuit.png",
  // Brasil Collection Rimani Moda (AOP)
  "6a473ed28ccb03330c0bd277": "/product-photos/brasil-collection-aop.png",
  // Mexico Heritage Crop Tee (AOP)
  "6a40a8dfa7caa8b5d009a07c": "/product-photos/mexico-heritage-crop-tee.png",
  // Rimani Heritage Collection™ | Mexico 1986 Aztec Edition Crop Tee
  "6a39fc7e60b002b11f0554d5": "/product-photos/mexico-1986-aztec-crop-tee.png",
  // Tiko Treasure Hunt Jungle Explorer Jersey 07 Founder's Edition
  "6a3b16bf0504a2c12d056a9c": "/product-photos/tiko-treasure-hunt-jersey.png",
  // Panama En La Sangre Eagle Sports Jersey
  "6a22603f29df92509d02bb0b": "/product-photos/panama-en-la-sangre-eagle-jersey.png",
  // Shango King Emblem Jersey (white) — Men's Sports Shirt with Crown & Crossed Axes
  "6a20007b5b8f9e9170081442": "/product-photos/shango-king-emblem-white.png",
  // Shango King Emblem Jersey (black) — Men's Sports Shirt with Crown & Crossed Axes
  "6a1ffb9d6178bfe66109ea50": "/product-photos/shango-king-emblem-black.png",
  // Eleggua / Eleggua Hooded Sweatshirt — Afro-Caribbean Orisha Devotional Hoodie
  "6a126aa3cc0f84ad1504f7c5": "/product-photos/eleggua-devotional-hoodie.png",
  // Somos la Sele | Panama Crest Cotton T-Shirt | Rimani Moda
  "6a14d8b755cf9d0e0701497e": "/product-photos/somos-la-sele-crest-tee.png",
  // Panamá en la Sangre | Heritage Cotton T-Shirt | Rimani Moda
  "6a14d67545ee82bb49090c56": "/product-photos/panama-en-la-sangre-heritage-tee.png",
  // Panama en la Sangre Design
  "6a14d3b303068d02250419d3": "/product-photos/panama-en-la-sangre-design.png",
  // Somos la Sele | Panama DryBlend T-Shirt with Sleeve Prints
  "6a130cedf7587812bc0bdcca": "/product-photos/somos-la-sele-dryblend-sleeve-tee.png",
  // Somos la Sele Performance T-Shirt
  "6a12a8ec8d770100f80ad7be": "/product-photos/somos-la-sele-performance-tee.png",
  // Eleguá Devotional T-Shirt — Afro-Caribbean Orisha Tribute Tee
  "6a14b80545ee82bb4908fcd8": "/product-photos/eleggua-el-dueno-tee.png",
  // Shango Rey del Fuego Shirt
  "6a12f4fc8d770100f80b01e9": "/product-photos/shango-el-rey-del-trueno-tee.png",
  // Friendsmas Social Club Christmas T-Shirt | Rimani Moda
  "6afaf22b550b27ec9407a3d3": "/product-photos/friendsmas-social-club-tee.png",
  // Tamales y Christmas Holiday T-Shirt | Rimani Moda
  "6afaf226638f53d602074d82": "/product-photos/tamales-y-christmas-tee.png",
  // Feline Festive Christmas Cat T-Shirt | Rimani Moda
  "6afaf21fddbbdc727001622d": "/product-photos/feline-festive-tee.png",
  // Cotton Canvas Tote Bag (Eleguá design)
  "6a1242cc6cd39bbdae0c4bba": "/product-photos/eleggua-tote-bag.png",
  // RIMANI BUNNY LUXE SNAPBACK Hat
  "6a3ecbe1a7caa8b5d0081885": "/product-photos/rimani-bunny-snapback.png",
  // Chango 'Rey 06' Graphic T-Shirt — Brazil Edition Football Fan Tee
  "6a125cdbf15b2b15870ba789": "/product-photos/chango-brasil-edition-tee.png",
  // Rimani Embroidered Rabbit Logo Knit Beanie
  "6b0d032ea75fc3fbd9050b5c": "/product-photos/rimani-bunny-beanie.png",
  // Wild Leopard Tropical Botanical Latte Mug
  "6b0d05c1f6552889e008f1bc": "/product-photos/wild-leopard-tropical-mug.png",
  // RIMANI Christmas Bunny Heart Ornament
  "6b0d0a8eb3c3ae860903d923": "/product-photos/rimani-bunny-christmas-ornament.png",
  // Panama en la Sangre Edition
  "6a33221ff64fd70ae80a90c1": "/product-photos/panama-en-la-sangre-edition-tee.png",
};

export function getCustomHeroImage(productId: string): string | null {
  return CUSTOM_HERO_IMAGES[productId] || null;
}
