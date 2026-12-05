import type { StoreProduct } from "./types";

export interface Category {
  slug: string;
  label: string;
  match?: RegExp;
  // Titles matching this are kept out even if `match` hits.
  exclude?: RegExp;
}

// Order here is nav order. Categories are matched by title against the
// real catalog — no manual tagging to keep in sync. A product can appear
// in more than one category page (e.g. a Fuego piece is also Women); each
// collection page just filters the live catalog by its own matcher.
export const CATEGORIES: Category[] = [
  { slug: "new-arrivals", label: "New Arrivals" },
  { slug: "women", label: "Women", match: /dress|swimsuit|crop|\bbra\b|skirt/i },
  {
    slug: "men",
    label: "Men",
    match: /hoodie|jersey|raglan|snapback|hat\b/i,
  },
  {
    slug: "fuego-activewear",
    label: "Fuego Activewear",
    match: /rimani fuego/i,
  },
  { slug: "gaming-gear", label: "Gaming Gear", match: /after dark/i },
  {
    slug: "heritage",
    label: "Heritage",
    match: /panam[aá]|m[eé]xico|brasil|brazil|argentin|heritage|bandera|flag|mola|sele/i,
    // Orisha pieces (e.g. Chango/Shango Brazil Edition) live in Spiritual only.
    exclude: /elegu|yemay|chang[oó]|shango|orisha|oshun|obatala/i,
  },
  {
    slug: "spiritual",
    label: "Spiritual",
    match: /elegu|yemay|chang[oó]|shango|orisha|oshun|obatala/i,
  },
  {
    slug: "holiday",
    label: "Holiday",
    match: /christmas|xmas|claus|elf|friendsmas|tamales y christmas|feline festive|ornament/i,
  },
  {
    slug: "accessories",
    label: "Accessories",
    match: /hat\b|snapback|cap\b|bag|tote|backpack|pouch|beanie|mug|phone case|\bcase\b/i,
  },
];

const NEW_ARRIVALS_COUNT = 8;

// Printify product ids are roughly chronological (newer catalog entries
// sort as a larger hex id), so sorting by id descending approximates
// newest-first without needing a separate "new arrival" flag anywhere.
export function sortByNewest(products: StoreProduct[]): StoreProduct[] {
  return [...products].sort((a, b) => (a.id < b.id ? 1 : -1));
}

export function productsForCategory(
  slug: string,
  products: StoreProduct[]
): StoreProduct[] {
  if (slug === "new-arrivals") {
    return sortByNewest(products).slice(0, NEW_ARRIVALS_COUNT);
  }
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category?.match) return [];
  return products.filter(
    (p) =>
      category.match!.test(p.title) &&
      !(category.exclude && category.exclude.test(p.title))
  );
}

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
