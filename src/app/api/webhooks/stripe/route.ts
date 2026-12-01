import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { submitOrder, findOrderByExternalId } from "@/lib/printify";
import { sendOrderFailureAlert } from "@/lib/alerts";
import { claimSession } from "@/lib/order-claim";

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

      // Only fulfil paid sessions.
      if (full.payment_status !== "paid") {
        console.error("Session not paid, skipping", session.id, full.payment_status);
        return NextResponse.json({ received: true });
      }

      // Duplicate protection: a repeated webhook must never create a second order.
      if (full.metadata?.printify_order_id) {
        return NextResponse.json({ received: true, duplicate: true });
      }
      try {
        const existing = await findOrderByExternalId(session.id);
        if (existing) {
          await stripe.checkout.sessions
            .update(session.id, { metadata: { printify_order_id: existing.id } })
            .catch(() => undefined);
          return NextResponse.json({ received: true, duplicate: true });
        }
      } catch (lookupErr) {
        // Never lose a paid order because the lookup failed.
        console.error("Printify duplicate lookup failed, continuing", lookupErr);
      }

      // Atomic claim: only one delivery may submit this order at a time.
      const claim = await claimSession(stripe, session.id);
      if (claim.status === "in_progress") {
        // Another delivery is submitting it. 500 makes Stripe retry later,
        // when printify_order_id will be set (skip) or the claim is stale.
        return NextResponse.json({ error: "Order in progress" }, { status: 500 });
      }

      const details = full.customer_details;
      const shipping = full.collected_information?.shipping_details;
      const address = shipping?.address || details?.address;
      const fullName = shipping?.name || details?.name || "Customer";
      const [firstName, ...rest] = fullName.split(" ");

      const created = await submitOrder({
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

      await stripe.checkout.sessions
        .update(session.id, { metadata: { printify_order_id: created.id } })
        .catch((e) => console.error("Could not record Printify order id", e));
    } catch (err) {
      console.error("Failed to submit Printify order", err);
      await sendOrderFailureAlert({
        sessionId: session.id,
        paymentStatus: session.payment_status,
        amountTotal: session.amount_total,
        customerEmail: session.customer_details?.email ?? null,
        error: err instanceof Error ? err.message : String(err),
        cartSummary: (session.metadata?.cart || "[]"),
        addressSummary: JSON.stringify(
          session.collected_information?.shipping_details ?? session.customer_details?.address ?? {}
        ),
      }).catch(() => undefined);
      // Return 500 so Stripe retries the webhook rather than silently losing the order.
      return NextResponse.json(
        { error: "Order submission failed" },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ received: true });
}
