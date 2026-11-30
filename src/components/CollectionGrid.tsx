"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { StoreProduct } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/categories";
import { salePrice } from "@/lib/pricing";

const PRICE_BUCKETS = [
  { label: "Any price", min: 0, max: Infinity },
  { label: "Under $25", min: 0, max: 2500 },
  { label: "$25 – $50", min: 2500, max: 5000 },
  { label: "$50 – $75", min: 5000, max: 7500 },
  { label: "$75+", min: 7500, max: Infinity },
];

function optionValues(products: StoreProduct[], name: string) {
  const values = new Set<string>();
  for (const p of products) {
    const opt = p.options.find((o) => o.name.toLowerCase() === name);
    opt?.values.forEach((v) => values.add(v.title));
  }
  return Array.from(values).sort();
}

export function CollectionGrid({
  slug,
  products,
}: {
  slug: string;
  products: StoreProduct[];
}) {
  const router = useRouter();
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [priceIdx, setPriceIdx] = useState(0);

  const sizes = useMemo(() => optionValues(products, "sizes"), [products]);
  const colors = useMemo(() => optionValues(products, "colors"), [products]);
  const bucket = PRICE_BUCKETS[priceIdx];

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const saleMin = salePrice(p.minPrice);
      const saleMax = salePrice(p.maxPrice);
      if (saleMax < bucket.min || saleMin > bucket.max) return false;
      if (size) {
        const opt = p.options.find((o) => o.name.toLowerCase() === "sizes");
        if (!opt?.values.some((v) => v.title === size)) return false;
      }
      if (color) {
        const opt = p.options.find((o) => o.name.toLowerCase() === "colors");
        if (!opt?.values.some((v) => v.title === color)) return false;
      }
      return true;
    });
  }, [products, size, color, bucket]);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-3 border-b border-border pb-6 text-sm">
        <select
          value={slug}
          onChange={(e) => router.push(`/collections/${e.target.value}`)}
          className="border border-border bg-background px-3 py-2"
        >
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>

        {sizes.length > 0 && (
          <select
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="border border-border bg-background px-3 py-2"
          >
            <option value="">All sizes</option>
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}

        {colors.length > 0 && (
          <select
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="border border-border bg-background px-3 py-2"
          >
            <option value="">All colors</option>
            {colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}

        <select
          value={priceIdx}
          onChange={(e) => setPriceIdx(Number(e.target.value))}
          className="border border-border bg-background px-3 py-2"
        >
          {PRICE_BUCKETS.map((b, i) => (
            <option key={b.label} value={i}>
              {b.label}
            </option>
          ))}
        </select>

        <span className="ml-auto text-muted">
          {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">
          No pieces match those filters yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
