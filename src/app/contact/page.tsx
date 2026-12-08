import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Rimani Moda: call (713) 489-3538 or email support@rimanimoda.net for help with an order, sizing, shipping or a reprint or refund.",
  alternates: { canonical: "/contact" },
};

const EMAIL = "support@rimanimoda.net";
const PHONE_DISPLAY = "(713) 489-3538";
const PHONE_TEL = "+17134893538";

export default function ContactPage() {
  return (
    <div className="container-page max-w-2xl py-16 sm:py-20">
      <h1 className="text-2xl tracking-tight sm:text-3xl">Contact us</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Questions about an order, sizing, shipping, or a reprint or refund?
        Reach a real person using either option below.
      </p>

      <dl className="mt-10 space-y-6 text-sm">
        <div>
          <dt className="font-medium">Phone</dt>
          <dd className="mt-1 text-muted">
            <a href={`tel:${PHONE_TEL}`} className="text-foreground underline">
              {PHONE_DISPLAY}
            </a>
          </dd>
        </div>
        <div>
          <dt className="font-medium">Email</dt>
          <dd className="mt-1 text-muted">
            <a href={`mailto:${EMAIL}`} className="text-foreground underline">
              {EMAIL}
            </a>
          </dd>
        </div>
      </dl>

      <h2 className="mt-12 text-lg font-medium">Before you write</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
        <li>
          Include your order number and the email you used at checkout so we
          can find your order quickly.
        </li>
        <li>
          For a damaged, defective or incorrect item, attach a clear photo.
          Details are on the{" "}
          <Link href="/returns" className="text-foreground underline">
            Shipping &amp; Returns
          </Link>{" "}
          page.
        </li>
        <li>
          To check an order, use{" "}
          <Link href="/account" className="text-foreground underline">
            Order status
          </Link>
          .
        </li>
      </ul>
    </div>
  );
}
