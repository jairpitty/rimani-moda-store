import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

// TEMPORARY read-only diagnostic: returns Printify's full shipping quote
// (every tier) for a cart and destination. Free API call, creates no order.
// Needs the ALERT_TEST_TOKEN env var in the x-alert-test-token header; without
// it the route answers 404. Remove after the shipping audit.
export async function POST(req: NextRequest) {
  const expected = process.env.ALERT_TEST_TOKEN;
  if (!expected) return new NextResponse("Not found", { status: 404 });
  const given = Buffer.from(req.headers.get("x-alert-test-token") || "");
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const body = (await req.json()) as {
    lines: { productId: string; variantId: number; quantity: number }[];
    address: Record<string, string>;
  };
  const shop = process.env.PRINTIFY_SHOP_ID || "5074343";
  const res = await fetch(`https://api.printify.com/v1/shops/${shop}/orders/shipping.json`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PRINTIFY_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      line_items: body.lines.map((l) => ({
        product_id: l.productId,
        variant_id: l.variantId,
        quantity: l.quantity,
      })),
      address_to: {
        first_name: "Audit",
        last_name: "Quote",
        phone: "5555550100",
        address1: "1 Main St",
        ...body.address,
      },
    }),
    cache: "no-store",
  });
  const text = await res.text();
  return new NextResponse(JSON.stringify({ status: res.status, body: text.slice(0, 1500) }), {
    headers: { "content-type": "application/json" },
  });
}
