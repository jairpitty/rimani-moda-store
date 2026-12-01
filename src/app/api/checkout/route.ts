import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import type { CartLine } from "@/lib/types";
import { parseCountry, priceCart, shippingForCart } from "@/lib/cart-pricing";
import {
  UNSUPPORTED_DESTINATION_MESSAGE,
  checkDestination,
  isValidUsZip,
} from "@/lib/territory";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { lines: CartLine[]; country?: string; zip?: string };

    if (!Array.isArray(body.lines) || body.lines.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Prices come from the live catalog, not from the browser.
    const lines = await priceCart(body.lines);
    if (!lines) {
      return NextResponse.json(
        { error: "An item in your cart is no longer available" },
        { status: 400 }
      );
    }

    const country = parseCountry(body.country);

    // Territory guard (server-side, before any Stripe session exists).
    // US orders must state a ZIP code so we can refuse territories and
    // military addresses before the customer pays.
    const zip = typeof body.zip === "string" ? body.zip.trim().slice(0, 10) : "";
    if (country === "US") {
      if (!isValidUsZip(zip)) {
        return NextResponse.json(
          { error: "Enter a valid 5-digit ZIP code to continue.", code: "zip_required" },
          { status: 400 }
        );
      }
      const dest = checkDestination({ country, zip });
      if (!dest.ok) {
        return NextResponse.json(
          { error: UNSUPPORTED_DESTINATION_MESSAGE, code: "unsupported_destination" },
          { status: 422 }
        );
      }
    }

    // Printify's real shipping cost for this cart and destination.
    const shippingCents = await shippingForCart(lines, country, zip);

    const origin =
      req.headers.get("origin") ||
      `https://${req.headers.get("host")}` ||
      "https://rimanimoda.net";

    const stripe = getStripe();

    // Stripe requires absolute image URLs. Our own hero photos are stored
    // as relative paths (e.g. /product-photos/x.png) — only Printify's own
    // CDN images are already absolute, so only those can be passed through.
    const absoluteImage = (url: string | undefined) =>
      url && /^https?:\/\//.test(url) ? url : undefined;

    // Keep only what the webhook needs to submit the Printify order later.
    const printifyCart = lines.map((l) => ({
      productId: l.productId,
      variantId: l.variantId,
      quantity: l.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lines.map((l) => ({
        quantity: l.quantity,
        price_data: {
          currency: "usd",
          unit_amount: l.price,
          // Prices are pre-tax; Stripe Tax adds sales tax on top.
          tax_behavior: "exclusive",
          product_data: {
            // Physical goods (not Stripe's default "electronically supplied
            // services" category).
            tax_code: "txcd_99999999",
            name: `${l.title} — ${l.variantTitle}`,
            images: absoluteImage(l.image) ? [absoluteImage(l.image)!] : undefined,
          },
        },
      })),
      shipping_address_collection: {
        allowed_countries: [country],
      },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: shippingCents, currency: "usd" },
            display_name: "Standard shipping",
            tax_behavior: "exclusive",
            tax_code: "txcd_92010001",
          },
        },
      ],
      // Sales tax: turn on by setting STRIPE_TAX_ENABLED=true in Vercel once
      // Stripe Tax is set up in the Stripe dashboard (otherwise Stripe
      // rejects the session).
      ...(process.env.STRIPE_TAX_ENABLED === "true"
        ? { automatic_tax: { enabled: true } }
        : {}),
      phone_number_collection: { enabled: true },
      // Never allow promotion codes: discounts exist only as the per-product
      // capped price in src/lib/pricing.ts, so nothing can stack or bypass it.
      allow_promotion_codes: false,
      // Every displayed price already reflects any storewide discount
      // (see src/lib/pricing.ts) — no promo code needed, and turning this
      // back on would let a code stack on top of an already-discounted
      // price.
      metadata: {
        cart: JSON.stringify(printifyCart),
        declared_zip: zip,
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Checkout session creation failed", err);
    return NextResponse.json(
      { error: "Could not start checkout" },
      { status: 500 }
    );
  }
}
