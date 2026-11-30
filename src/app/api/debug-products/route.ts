import { NextResponse } from "next/server";
import { getProducts } from "@/lib/printify";

export async function GET() {
  const products = await getProducts();
  const list = products.map((p) => ({ id: p.id, title: p.title }));
  return NextResponse.json({ count: list.length, list });
}
