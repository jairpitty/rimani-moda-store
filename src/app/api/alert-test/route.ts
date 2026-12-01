import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { sendOrderFailureAlert } from "@/lib/alerts";

// TEMPORARY: sends one clearly-labelled TEST alert so we can confirm email
// delivery without a paid order. Requires the ALERT_TEST_TOKEN env var in the
// x-alert-test-token header; without the env var the route does not exist.
// Remove this route after verifying.
let lastSent = 0;

export async function POST(req: NextRequest) {
  const expected = process.env.ALERT_TEST_TOKEN;
  if (!expected) return new NextResponse("Not found", { status: 404 });

  const given = req.headers.get("x-alert-test-token") || "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return new NextResponse("Not found", { status: 404 });
  }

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
