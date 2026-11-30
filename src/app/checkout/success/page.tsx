import Link from "next/link";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";

export default async function CheckoutSuccessPage(
  props: PageProps<"/checkout/success">
) {
  const params = await props.searchParams;
  const hasSession = typeof params.session_id === "string";

  return (
    <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
      <ClearCartOnMount />
      <h1 className="text-3xl font-semibold tracking-tight">
        {hasSession ? "Thank you — order confirmed." : "Order status unknown"}
      </h1>
      <p className="max-w-md text-sm text-muted">
        {hasSession
          ? "We've sent your order to production. A confirmation email is on its way, with tracking to follow once it ships."
          : "We couldn't confirm this checkout session. If you were charged, contact us and we'll sort it out."}
      </p>
      <Link
        href="/"
        className="mt-4 inline-flex items-center rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background"
      >
        Continue shopping
      </Link>
    </div>
  );
}
