import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import type { CartLine } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { lines } = (await req.json()) as { lines: CartLine[] };

    if (!Array.isArray(lines) || lines.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const origin =
      req.headers.get("origin") ||
      `https://${req.headers.get("host")}` ||
      "https://rimanimoda.net";

    const stripe = getStripe();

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
          product_data: {
            name: `${l.title} — ${l.variantTitle}`,
            images: l.image ? [l.image] : undefined,
          },
        },
      })),
      shipping_address_collection: {
        allowed_countries: ["US", "CA"],
      },
      phone_number_collection: { enabled: true },
      allow_promotion_codes: true,
      metadata: {
        cart: JSON.stringify(printifyCart),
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
