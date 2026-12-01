import { NextResponse } from "next/server";
import { sendOrderFailureAlert } from "@/lib/alerts";

// TEMPORARY: sends one clearly-labelled TEST alert so we can confirm email
// delivery without a paid order. Takes no input. Remove after verifying.
let lastSent = 0;

export async function POST() {
  if (Date.now() - lastSent < 60_000) {
    return NextResponse.json({ error: "Try again in a minute" }, { status: 429 });
  }
  lastSent = Date.now();
  const result = await sendOrderFailureAlert({
    sessionId: "cs_TEST_ALERT_ONLY",
    paymentStatus: "TEST - no real order",
    amountTotal: null,
    customerEmail: null,
    error: "This is a test of the failure alert. No customer or order is affected.",
    cartSummary: "(test)",
    addressSummary: "(test)",
  });
  return NextResponse.json(result, { status: result.sent ? 200 : 503 });
}
