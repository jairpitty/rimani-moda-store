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
  {
    slug: "women",
    label: "Women",
    match: /dress|swimsuit|crop|\bbra\b|skirt|legging|yoga shorts|\bwomen['’]?s\b/i,
  },
  {
    slug: "men",
    label: "Men",
    match: /hoodie|jersey|raglan|snapback|hat\b|aop tee|\bmen['’]?s\b/i,
    exclude: /\bwomen['’]?s\b/i,
  },
  {
    slug: "fuego-activewear",
    label: "Fuego Activewear",
    match: /rimani fuego|fuego.*(legging|sports bra|yoga|activewear)/i,
  },
  { slug: "gaming-gear", label: "Gaming Gear", match: /after dark/i },
  {
    slug: "heritage",
    label: "Heritage",
    match: /panam[aá]|m[eé]xico|brasil|brazil|argentin|heritage|bandera|flag|mola|sele|pollera|patria/i,
    // Orisha pieces (e.g. Chango/Shango Brazil Edition) live in Spiritual only.
    exclude: /eleg+u|yemay|chang[oó]|shango|orisha|oshun|obatala/i,
  },
  {
    slug: "spiritual",
    label: "Spiritual",
    match: /eleg+u|yemay|chang[oó]|shango|orisha|oshun|obatala/i,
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

// A Printify tag of "Shop <section name>" (e.g. "Shop Women") puts a product in
// that section whatever its title says. The "Shop " prefix keeps Printify's own
// automatic tags from moving products around.
function hasSectionTag(category: Category, tags: string[]): boolean {
  const wanted = `shop ${category.label}`.toLowerCase();
  return tags.some((tag) => tag.trim().toLowerCase() === wanted);
}

// Accents are stripped before matching, so "ÉLÉGÚA" matches /eleg+u/.
type Sortable = Pick<StoreProduct, "title" | "tags" | "createdAt">;

// Designs added to Printify from this date on: a unisex top (Tee, Shirt,
// Sweatshirt, Hoodie) goes in both Women and Men. Older listings are left in
// the sections already approved for them.
const UNISEX_FROM = Date.parse("2026-12-16T07:00:00Z");
const UNISEX_TOP = /\btee\b|t-shirt|\bshirt\b|sweatshirt|hoodie|crewneck|raglan/i;
const NOT_FOR: Record<string, RegExp> = {
  women: /\bmen['’]?s\b|\bkids\b/i,
  men: /\bwomen['’]?s\b|\bkids\b|crop|dress/i,
};

function isNewUnisexTop(slug: string, title: string, createdAt: string): boolean {
  const notFor = NOT_FOR[slug];
  return (
    !!notFor &&
    Date.parse(createdAt) >= UNISEX_FROM &&
    UNISEX_TOP.test(title) &&
    !notFor.test(title)
  );
}

function matchesRules(
  category: Category,
  { title, tags, createdAt }: Sortable
): boolean {
  if (hasSectionTag(category, tags)) return true;
  if (isNewUnisexTop(category.slug, title, createdAt)) return true;
  const t = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return !!category.match?.test(t) && !category.exclude?.test(t);
}

// A product no rule or tag places still shows in both Women and Men, so a new
// product is never left out of every section.
const FALLBACK_SLUGS = ["women", "men"];

export function inCategory(category: Category, product: Sortable): boolean {
  if (matchesRules(category, product)) return true;
  return (
    FALLBACK_SLUGS.includes(category.slug) &&
    !CATEGORIES.some((c) => matchesRules(c, product))
  );
}

export function productsForCategory(
  slug: string,
  products: StoreProduct[]
): StoreProduct[] {
  if (slug === "new-arrivals") {
    return sortByNewest(products).slice(0, NEW_ARRIVALS_COUNT);
  }
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) return [];
  return products.filter((p) => inCategory(category, p));
}

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
