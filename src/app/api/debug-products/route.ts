import { NextResponse } from "next/server";
import { getProducts } from "@/lib/printify";

// Temporary debug route — lists product id + title (no secrets) so we can
// map a title to its full Printify id for custom-images.ts. Removed once
// the hero-photo mapping is done.
//
// ?raw=1 bypasses the visible/is_locked filter in getProducts() and hits
// the Printify API directly, to diagnose a product that exists on Printify
// but isn't showing up on the storefront (e.g. not published to this
// sales channel, or locked).
export async function GET(req: Request) {
  const url = new URL(req.url);
  if (url.searchParams.get("raw") === "1") {
    const page = url.searchParams.get("page") || "1";
    const token = process.env.PRINTIFY_API_TOKEN;
    const shopId = process.env.PRINTIFY_SHOP_ID || "5074343";
    const res = await fetch(
      `https://api.printify.com/v1/shops/${shopId}/products.json?limit=50&page=${page}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const json = await res.json();
    return NextResponse.json({
      total: json.total ?? json.data?.length,
      current_page: json.current_page,
      last_page: json.last_page,
      products: (json.data || []).map((p: { id: string; title: string; visible: boolean; is_locked: boolean }) => ({
        id: p.id,
        title: p.title,
        visible: p.visible,
        is_locked: p.is_locked,
      })),
    });
  }
  const products = await getProducts();
  return NextResponse.json(
    products.map((p) => ({ id: p.id, title: p.title, handle: p.handle }))
  );
}
