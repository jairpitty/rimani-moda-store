import "server-only";

// Emails the store owner when a paid order could not be sent to Printify.
// Uses Resend's HTTP API (no extra package). Needs two env vars in Vercel:
//   RESEND_API_KEY  - API key from resend.com (free tier is enough)
//   ALERT_EMAIL_TO  - the address that should receive alerts
// Without them the alert is only written to the Vercel logs.
export async function sendOrderFailureAlert(details: {
  sessionId: string;
  paymentStatus: string;
  amountTotal: number | null;
  customerEmail: string | null;
  error: string;
  cartSummary: string;
  addressSummary: string;
  // "verification" = we could not confirm whether Printify already has this
  // order, so we deliberately did NOT submit it (prevents duplicate charges).
  kind?: "submit_failed" | "verification" | "unsupported_destination";
}): Promise<{ sent: boolean; reason?: string }> {
  const verification = details.kind === "verification";
  const territory = details.kind === "unsupported_destination";
  const subject = territory
    ? `ACTION NEEDED: paid order to unsupported address, NOT sent to Printify (${details.sessionId.slice(-10)})`
    : verification
    ? `ACTION NEEDED: paid order on hold, could not verify with Printify (${details.sessionId.slice(-10)})`
    : `ACTION NEEDED: paid order not sent to Printify (${details.sessionId.slice(-10)})`;
  const total =
    details.amountTotal != null ? `$${(details.amountTotal / 100).toFixed(2)}` : "unknown";
  const text = [
    territory
      ? "A customer paid on rimanimoda.net but entered a delivery address we do not ship to (US territory, military address or other unsupported destination). The order was deliberately NOT sent to Printify because shipping there costs far more than the customer paid."
      : verification
      ? "A customer paid on rimanimoda.net. We could not confirm whether Printify already has this order, so it was NOT submitted again (to avoid a duplicate production charge). Stripe will keep retrying the check."
      : "A customer paid on rimanimoda.net but the order did not reach Printify.",
    "",
    `Order number (Stripe session): ${details.sessionId}`,
    `Payment status: ${details.paymentStatus}`,
    `Amount paid: ${total}`,
    `Customer email: ${details.customerEmail ?? "unknown"}`,
    "",
    "Items:",
    details.cartSummary,
    "",
    "Ship to:",
    details.addressSummary,
    "",
    verification || territory ? "Why it is on hold:" : "Error from Printify:",
    details.error,
    "",
    "What to do:",
    ...(territory
      ? [
          "1. Do NOT create this order in Printify.",
          "2. Email the customer, then refund the payment in Stripe (Stripe does not return its processing fee), or agree a corrected shipping charge with them first.",
        ]
      : verification
      ? [
          "1. In Printify, search Orders for the Stripe session ID above. If it is there, do nothing; the order is fine.",
          "2. If it is NOT there, wait for the next automatic retry, or create the order by hand in Printify with the items and address above, using the session ID as the external ID.",
          "3. Do not create it by hand if it is already in Printify.",
        ]
      : [
    "1. Stripe will retry this order automatically for a while. Check the Vercel logs and the Stripe webhook page first; it may already have gone through.",
    "2. In Printify, search Orders for the Stripe session ID above. If it is there, do nothing.",
    "3. If it is not there, create the order by hand in Printify with the items and address above, and use the session ID as the external ID.",
    "4. If the error says a product or variant is unavailable, refund the payment in Stripe and email the customer.",
        ]),
  ].join("\n");

  console.error("ORDER FAILURE ALERT", subject, text);

  const key = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL_TO;
  if (!key || !to) {
    console.error("Alert email not sent: RESEND_API_KEY or ALERT_EMAIL_TO is not set");
    return { sent: false, reason: "RESEND_API_KEY or ALERT_EMAIL_TO is not set" };
  }
  // Up to 3 attempts. Network errors, 429 and 5xx are retried with a short
  // pause; other 4xx errors (bad key, unverified recipient) fail at once
  // because retrying cannot fix them. Every failed attempt is logged with the
  // "ALERT EMAIL DELIVERY FAILED" prefix so it can be searched in Vercel logs.
  // If all attempts fail the caller gets sent:false, and the Stripe webhook
  // then returns 500 so Stripe itself keeps retrying the whole order.
  const maxAttempts = 3;
  const pauseMs = [500, 1500];
  let lastReason = "unknown";
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let retryable = true;
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.ALERT_EMAIL_FROM || "Rimani Moda Alerts <onboarding@resend.dev>",
          to: [to],
          subject,
          text,
        }),
      });
      if (res.ok) {
        if (attempt > 1) console.error(`Alert email delivered on attempt ${attempt}`);
        return { sent: true };
      }
      const body = await res.text();
      lastReason = `Resend ${res.status}: ${body.slice(0, 200)}`;
      retryable = res.status === 429 || res.status >= 500;
    } catch (err) {
      lastReason = String(err).slice(0, 200);
    }
    console.error(
      `ALERT EMAIL DELIVERY FAILED attempt ${attempt}/${maxAttempts} session=${details.sessionId} kind=${details.kind ?? "submit_failed"} reason=${lastReason}`,
    );
    if (!retryable || attempt === maxAttempts) break;
    await new Promise((r) => setTimeout(r, pauseMs[attempt - 1]));
  }
  return { sent: false, reason: lastReason };
}
