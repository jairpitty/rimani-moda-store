import Image from "next/image";
import Link from "next/link";
import type { StoreProduct } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { productDiscount, saleRange } from "@/lib/pricing";
import { WishlistButton } from "@/components/WishlistButton";

export function ProductCard({ product }: { product: StoreProduct }) {
  const range = saleRange(product);
  const minSale = range.min;
  const maxSale = range.max;
  const onSale = productDiscount(product) > 0;
  const priceLabel =
    minSale === maxSale
      ? formatPrice(minSale)
      : `${formatPrice(minSale)} – ${formatPrice(maxSale)}`;

  const colorOption = product.options.find(
    (o) => o.name.toLowerCase() === "colors" || o.name.toLowerCase() === "color"
  );

  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface">
        <WishlistButton productId={product.id} />
        {product.image && (
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <h3 className="mt-3 text-sm leading-snug text-foreground">
        {product.title}
      </h3>
      <p className="mt-1 flex items-baseline gap-2 text-sm">
        <span className="font-medium text-foreground">{priceLabel}</span>
        {onSale && (
          <span className="text-muted line-through">
            {minSale === maxSale
              ? formatPrice(product.minPrice)
              : `${formatPrice(product.minPrice)} – ${formatPrice(product.maxPrice)}`}
          </span>
        )}
      </p>
      {colorOption && colorOption.values.length > 1 && (
        <div className="mt-2 flex items-center gap-1.5">
          {colorOption.values.slice(0, 6).map((v) => (
            <span
              key={v.id}
              title={v.title}
              className="h-3 w-3 rounded-full border border-border"
              style={{ backgroundColor: v.colors?.[0] || "#ccc" }}
            />
          ))}
        </div>
      )}
    </Link>
  );
}
