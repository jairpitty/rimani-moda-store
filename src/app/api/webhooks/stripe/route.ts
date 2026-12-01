import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { submitOrder, verifyOrderByExternalId } from "@/lib/printify";
import { sendOrderFailureAlert } from "@/lib/alerts";
import { claimSession } from "@/lib/order-claim";
import { checkDestination } from "@/lib/territory";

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
      // Territory guard, last line of defence. The cart and checkout API
      // already refuse these addresses before payment; this catches anything
      // that still got through Stripe's address form. Never submit it.
      const destAddress =
        full.collected_information?.shipping_details?.address ?? full.customer_details?.address;
      const dest = checkDestination({
        country: destAddress?.country,
        state: destAddress?.state,
        zip: destAddress?.postal_code,
      });
      if (!dest.ok) {
        console.error("Unsupported delivery address, order held", session.id, dest.reason);
        let alerted = Boolean(full.metadata?.territory_alerted_at);
        if (!alerted) {
          const r = await sendOrderFailureAlert({
            kind: "unsupported_destination",
            sessionId: session.id,
            paymentStatus: full.payment_status,
            amountTotal: full.amount_total,
            customerEmail: full.customer_details?.email ?? null,
            error: dest.reason,
            cartSummary: full.metadata?.cart || "[]",
            addressSummary: JSON.stringify(destAddress ?? {}),
          }).catch(() => ({ sent: false }));
          if (r.sent) {
            alerted = true;
            await stripe.checkout.sessions
              .update(session.id, { metadata: { territory_alerted_at: String(Date.now()) } })
              .catch(() => undefined);
          }
        }
        // Alerted: stop here (retrying cannot fix it). Not alerted (email not
        // configured yet): 500 so Stripe keeps retrying and the failure stays
        // visible in the webhook log until the alert can be delivered.
        return alerted
          ? NextResponse.json({ received: true, held: "unsupported_destination" })
          : NextResponse.json({ error: "Held: unsupported destination" }, { status: 500 });
      }
      // Atomic claim: only one delivery may submit this order at a time.
      const claim = await claimSession(stripe, session.id);
      if (claim.status === "in_progress") {
        // Another delivery is submitting it. 500 makes Stripe retry later,
        // when printify_order_id will be set (skip) or the claim is stale.
        return NextResponse.json({ error: "Order in progress" }, { status: 500 });
      }

      // Verify with Printify before every submission. Fails closed: if we
      // cannot prove the order does not exist, we do not submit. A paid order
      // waiting for verification is better than a duplicate production charge.
      const check = await verifyOrderByExternalId(
        session.id,
        full.created ? full.created * 1000 : null
      );
      if (check.status === "found") {
        await stripe.checkout.sessions
          .update(session.id, { metadata: { printify_order_id: check.id } })
          .catch(() => undefined);
        return NextResponse.json({ received: true, duplicate: true });
      }
      if (check.status === "uncertain") {
        console.error("Printify verification uncertain, holding order", session.id, check.reason);
        // Alert once per session, not on every Stripe retry.
        if (!full.metadata?.verification_alerted_at) {
          await sendOrderFailureAlert({
            kind: "verification",
            sessionId: session.id,
            paymentStatus: full.payment_status,
            amountTotal: full.amount_total,
            customerEmail: full.customer_details?.email ?? null,
            error: check.reason,
            cartSummary: full.metadata?.cart || "[]",
            addressSummary: JSON.stringify(
              full.collected_information?.shipping_details ?? full.customer_details?.address ?? {}
            ),
          })
            .then((r) =>
              r.sent
                ? stripe.checkout.sessions.update(session.id, {
                    metadata: { verification_alerted_at: String(Date.now()) },
                  })
                : undefined
            )
            .catch(() => undefined);
        }
        return NextResponse.json({ error: "Order on hold: could not verify with Printify" }, { status: 500 });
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
