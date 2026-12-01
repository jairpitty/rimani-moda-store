"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import {
  UNSUPPORTED_DESTINATION_MESSAGE,
  checkDestination,
  isValidUsZip,
  remoteStateForZip,
} from "@/lib/territory";

export default function CartPage() {
  const { lines, subtotal, updateQuantity, removeLine } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [country, setCountry] = useState<"US" | "CA">("US");
  const [shipping, setShipping] = useState<number | null>(null);
  const [shippingError, setShippingError] = useState(false);
  const [zip, setZip] = useState("");

  // Message before payment: territories and military addresses are refused
  // here and again by the server (and the order webhook) so it cannot be
  // bypassed from this page.
  const blocked = country === "US" && !checkDestination({ country, zip }).ok;
  const zipReady = country !== "US" || isValidUsZip(zip);
  // Only Alaska/Hawaii ZIPs change the shipping quote, so only re-quote when
  // the customer moves into or out of one of them.
  const quoteZip = country === "US" && remoteStateForZip(zip) ? zip.trim().slice(0, 5) : "";

  // Printify's real shipping cost for this cart, recalculated when the cart
  // or destination changes.
  useEffect(() => {
    if (lines.length === 0) return;
    let cancelled = false;
    setShipping(null);
    setShippingError(false);
    fetch("/api/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines, country, zip: quoteZip }),
    })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (cancelled) return;
        if (ok && typeof d.shipping === "number") setShipping(d.shipping);
        else setShippingError(true);
      })
      .catch(() => {
        if (!cancelled) setShippingError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [lines, country, quoteZip]);

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, country, zip }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(
          data.code === "unsupported_destination" || data.code === "zip_required"
            ? data.error
            : "Something went wrong starting checkout. Please try again."
        );
        setLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Something went wrong starting checkout. Please try again.");
      setLoading(false);
    }
  };

  if (lines.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <Link
          href="/"
          className="mt-6 inline-flex items-center rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12 sm:py-16">
      <h1 className="mb-8 text-2xl font-semibold tracking-tight">Your Cart</h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <ul className="divide-y divide-border">
          {lines.map((line) => (
            <li key={line.variantId} className="flex gap-4 py-6">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-surface">
                {line.image && (
                  <Image src={line.image} alt={line.title} fill sizes="96px" className="object-cover" />
                )}
              </div>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{line.title}</p>
                    <p className="text-xs text-muted">{line.variantTitle}</p>
                  </div>
                  <p className="text-sm font-medium">
                    {formatPrice(line.price * line.quantity)}
                  </p>
                </div>
                <div className="mt-auto flex items-center gap-3 pt-2">
                  <div className="flex items-center rounded-full border border-border">
                    <button
                      className="px-3 py-1 text-sm"
                      onClick={() => updateQuantity(line.variantId, line.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="min-w-[1.5rem] text-center text-sm">
                      {line.quantity}
                    </span>
                    <button
                      className="px-3 py-1 text-sm"
                      onClick={() => updateQuantity(line.variantId, line.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeLine(line.variantId)}
                    className="text-xs text-muted underline-offset-2 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="h-fit rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Subtotal</span>
            <span className="font-medium">{formatPrice(subtotal)}</span>
          </div>
          <label className="mt-4 flex items-center justify-between text-sm">
            <span className="text-muted">Ship to</span>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value as "US" | "CA")}
              className="rounded-md border border-border bg-background px-2 py-1 text-sm"
            >
              <option value="US">United States</option>
              <option value="CA">Canada</option>
            </select>
          </label>
          {country === "US" && (
            <label className="mt-3 flex items-center justify-between text-sm">
              <span className="text-muted">ZIP code</span>
              <input
                value={zip}
                onChange={(e) => setZip(e.target.value.slice(0, 10))}
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="77002"
                aria-invalid={blocked}
                className="w-24 rounded-md border border-border bg-background px-2 py-1 text-right text-sm"
              />
            </label>
          )}
          {blocked && (
            <p role="alert" className="mt-3 text-xs text-red-600">
              {UNSUPPORTED_DESTINATION_MESSAGE}
            </p>
          )}
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-muted">Shipping</span>
            <span className="font-medium">
              {shipping !== null
                ? formatPrice(shipping)
                : shippingError
                  ? "Unavailable"
                  : "Calculating…"}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-sm">
            <span className="font-medium">Total</span>
            <span className="font-semibold">
              {shipping !== null ? formatPrice(subtotal + shipping) : "—"}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">
            Shipping is the standard rate for your order and destination.
          </p>
          {country === "US" && !zipReady && !blocked && (
            <p className="mt-1 text-xs text-muted">Enter your ZIP code to continue.</p>
          )}

          {error && <p className="mt-3 text-xs text-red-600">{error}</p>}

          <button
            onClick={handleCheckout}
            disabled={loading || shipping === null || blocked || !zipReady}
            className="mt-6 w-full rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            {loading ? "Redirecting…" : "Checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}
