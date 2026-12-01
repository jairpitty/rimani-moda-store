"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { StoreProduct } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { effectiveDiscount, salePrice } from "@/lib/pricing";

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function ProductDetail({ product }: { product: StoreProduct }) {
  const { addLine } = useCart();
  const router = useRouter();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    product.variants.find((v) => v.available)?.id ?? product.variants[0]?.id ?? null
  );
  const [added, setAdded] = useState(false);

  const variant = useMemo(
    () => product.variants.find((v) => v.id === selectedVariantId) || null,
    [product.variants, selectedVariantId]
  );

  const description = useMemo(
    () => stripHtml(product.description),
    [product.description]
  );

  const handleAddToCart = () => {
    if (!variant) return;
    addLine({
      productId: product.id,
      variantId: variant.id,
      title: product.title,
      variantTitle: variant.title,
      price: salePrice(variant.price, product.id, variant.title),
      image: product.image,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/cart");
  };

  return (
    <div className="container-page grid gap-10 py-10 sm:py-16 lg:grid-cols-2 lg:gap-16">
      <div>
        <div className="relative aspect-square overflow-hidden bg-surface">
          {product.images[activeImage] && (
            <Image
              src={product.images[activeImage]}
              alt={product.title}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          )}
        </div>
        {product.images.length > 1 && (
          <div className="mt-4 flex gap-3 overflow-x-auto">
            {product.images.map((img, i) => (
              <button
                key={img + i}
                onClick={() => setActiveImage(i)}
                className={`relative h-20 w-20 shrink-0 overflow-hidden border-2 transition-colors ${
                  i === activeImage ? "border-accent" : "border-transparent"
                }`}
              >
                <Image src={img} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {product.title}
        </h1>
        <p className="mt-3 flex items-baseline gap-3">
          <span className="text-xl font-semibold text-foreground">
            {variant ? formatPrice(salePrice(variant.price, product.id, variant.title)) : "—"}
          </span>
          {variant && effectiveDiscount(product.id, variant.title) > 0 && (
            <>
              <span className="text-base text-muted line-through">
                {formatPrice(variant.price)}
              </span>
              <span className="text-xs font-medium uppercase tracking-wide text-foreground/70">
                {Math.round(effectiveDiscount(product.id, variant.title) * 100)}% off
              </span>
            </>
          )}
        </p>

        {description && (
          <p className="mt-6 text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}

        {product.variants.length > 1 && (
          <div className="mt-8">
            <p className="mb-3 text-sm font-medium">Select an option</p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  disabled={!v.available}
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                    v.id === selectedVariantId
                      ? "border-foreground bg-foreground text-background"
                      : "border-border hover:border-foreground"
                  } ${!v.available ? "cursor-not-allowed opacity-40" : ""}`}
                >
                  {v.title}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleAddToCart}
            disabled={!variant}
            className="flex-1 rounded-full border border-foreground px-6 py-3 text-sm font-medium transition-colors hover:bg-surface disabled:opacity-40"
          >
            {added ? "Added ✓" : "Add to cart"}
          </button>
          <button
            onClick={handleBuyNow}
            disabled={!variant}
            className="flex-1 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-40"
          >
            Buy now
          </button>
        </div>

        <p className="mt-6 text-xs text-muted">
          Made to order. Ships in 3–7 business days.
        </p>
      </div>
    </div>
  );
}
