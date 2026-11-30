import { NextRequest, NextResponse } from "next/server";
import { getRawProduct } from "@/lib/printify";

// Temporary debug route — returns one product's raw variant prices (no
// secrets) so we can see exactly what Printify has configured. Removed
// once the pricing check is done.
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "missing id" }, { status: 400 });
  const p = await getRawProduct(id);
  return NextResponse.json({
    id: p.id,
    title: p.title,
    variants: p.variants.map((v) => ({
      id: v.id,
      title: v.title,
      price: v.price,
      is_enabled: v.is_enabled,
    })),
  });
}
