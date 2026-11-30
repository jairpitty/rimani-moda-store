import { NextResponse } from "next/server";
import { getProducts } from "@/lib/printify";

// Temporary debug route — lists product id + title only, no secrets.
// Used once to map custom photography to permanent Printify product IDs,
// then removed.
export async function GET() {
  const products = await getProducts();
  return NextResponse.json(
    products.map((p) => ({ id: p.id, title: p.title, handle: p.handle }))
  );
}
