import { NextRequest, NextResponse } from "next/server";
import type { CartLine } from "@/lib/types";
import { parseCountry, priceCart, shippingForCart } from "@/lib/cart-pricing";

// Shipping estimate for the cart page (Printify's real rate for this cart).
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { lines?: CartLine[]; country?: string; zip?: string };
    if (!Array.isArray(body.lines) || body.lines.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }
    const priced = await priceCart(body.lines);
    if (!priced) {
      return NextResponse.json(
        { error: "An item in your cart is no longer available" },
        { status: 400 }
      );
    }
    const shipping = await shippingForCart(
      priced,
      parseCountry(body.country),
      typeof body.zip === "string" ? body.zip.trim().slice(0, 10) : undefined
    );
    return NextResponse.json({ shipping });
  } catch (err) {
    console.error("Shipping estimate failed", err);
    return NextResponse.json({ error: "Could not calculate shipping" }, { status: 500 });
  }
}
