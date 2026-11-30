// Pure, client-safe formatting helpers. Kept separate from lib/stripe.ts,
// which pulls in the Stripe SDK and is marked "server-only" — components
// like ProductCard and the cart page only need the number formatting, not
// the Stripe client, so they import from here instead.

export function formatPrice(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}
