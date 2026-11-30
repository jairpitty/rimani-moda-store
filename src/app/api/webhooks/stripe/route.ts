import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { submitOrder } from "@/lib/printify";

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: "Webhook not configured" },
      { status: 400 }
    );
  }

  const stripe = getStripe();
  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      const full = await stripe.checkout.sessions.retrieve(session.id, {
        expand: ["customer_details"],
      });

      const cart: { productId: string; variantId: number; quantity: number }[] =
        JSON.parse(full.metadata?.cart || "[]");

      if (cart.length === 0) {
        console.error("Stripe session has no cart metadata", session.id);
        return NextResponse.json({ received: true });
      }

      const details = full.customer_details;
      const shipping = full.collected_information?.shipping_details;
      const address = shipping?.address || details?.address;
      const fullName = shipping?.name || details?.name || "Customer";
      const [firstName, ...rest] = fullName.split(" ");

      await submitOrder({
        externalId: session.id,
        lineItems: cart.map((c) => ({
          product_id: c.productId,
          variant_id: c.variantId,
          quantity: c.quantity,
        })),
        address: {
          first_name: firstName || "Customer",
          last_name: rest.join(" ") || "-",
          email: details?.email || "",
          phone: details?.phone || undefined,
          country: address?.country || "US",
          region: address?.state || undefined,
          address1: address?.line1 || "",
          address2: address?.line2 || undefined,
          city: address?.city || "",
          zip: address?.postal_code || "",
        },
      });
    } catch (err) {
      console.error("Failed to submit Printify order", err);
      // Return 500 so Stripe retries the webhook rather than silently losing the order.
      return NextResponse.json(
        { error: "Order submission failed" },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ received: true });
}
