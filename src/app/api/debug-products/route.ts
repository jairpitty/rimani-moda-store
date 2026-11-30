import { NextResponse } from "next/server";
import { getProducts } from "@/lib/printify";

// Temporary debug route — lists product id + title (no secrets) so we can
// map a title to its full Printify id for custom-images.ts. Removed once
// the hero-photo mapping is done.
export async function GET() {
  const products = await getProducts();
  return NextResponse.json(
    products.map((p) => ({ id: p.id, title: p.title, handle: p.handle }))
  );
}
