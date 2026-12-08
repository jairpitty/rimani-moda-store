import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Rimani Moda: made-to-order apparel and accessories celebrating Latin American heritage, faith and culture, designed with pride and made in the USA.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-page max-w-2xl py-16 sm:py-20">
      <h1 className="text-2xl tracking-tight sm:text-3xl">About Rimani Moda</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Rimani Moda is a made-to-order clothing and accessories brand built
        around one idea: wear your culture. Our collections celebrate Panamanian
        and Latin American heritage, spiritual tradition, activewear and
        holiday pieces.
      </p>

      <h2 className="mt-10 text-lg font-medium">How it works</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
        <li>Every piece is made to order after you place your order.</li>
        <li>Orders ship in 3–7 business days, then travel with the carrier.</li>
        <li>Designed with pride, made in the USA.</li>
        <li>
          If something arrives damaged, defective or incorrect, we reprint or
          refund it. See{" "}
          <Link href="/returns" className="text-foreground underline">
            Shipping &amp; Returns
          </Link>
          .
        </li>
      </ul>

      <h2 className="mt-10 text-lg font-medium">Talk to us</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Call{" "}
        <a href="tel:+17134893538" className="text-foreground underline">
          (713) 489-3538
        </a>{" "}
        or email{" "}
        <a
          href="mailto:support@rimanimoda.net"
          className="text-foreground underline"
        >
          support@rimanimoda.net
        </a>
        . You can also visit our{" "}
        <Link href="/contact" className="text-foreground underline">
          contact page
        </Link>
        .
      </p>

      <p className="mt-10 text-xs text-muted">Rimani Moda is a Rimani Technologies brand.</p>
    </div>
  );
}
