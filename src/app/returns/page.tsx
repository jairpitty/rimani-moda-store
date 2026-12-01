import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Returns & Refunds",
  description:
    "Rimani Moda returns and refund policy: free reprint or refund for damaged, defective or incorrect items reported within 30 days of delivery.",
  alternates: { canonical: "/returns" },
};

const EMAIL = "support@rimanimoda.net";

export default function ReturnsPage() {
  return (
    <div className="container-page max-w-2xl py-16 sm:py-20">
      <h1 className="text-2xl tracking-tight sm:text-3xl">Returns &amp; Refunds</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Every Rimani Moda piece is made to order just for you, so we can&apos;t
        accept returns or exchanges for change of mind. If something is wrong
        with your order, we&apos;ll make it right.
      </p>

      <h2 className="mt-10 text-lg font-medium">What we cover</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        We&apos;ll send a free reprint or issue a refund — your choice — if your
        order arrives:
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
        <li>Damaged</li>
        <li>Defective or with a print or manufacturing flaw (faded, smudged or misprinted)</li>
        <li>Not what you ordered (wrong item, design, size or color shipped)</li>
        <li>Lost, with tracking showing it never arrived</li>
      </ul>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        You don&apos;t need to send the item back.
      </p>

      <h2 className="mt-10 text-lg font-medium">What we can&apos;t cover</h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
        <li>Change of mind, or you ordered the wrong size or color</li>
        <li>An incorrect or incomplete shipping address entered at checkout</li>
        <li>Normal wear, or damage after delivery from washing or use</li>
      </ul>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Please check the size information on the product page before you order.
      </p>

      <h2 className="mt-10 text-lg font-medium">How to request a reprint or refund</h2>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-muted">
        <li>
          Email{" "}
          <a href={`mailto:${EMAIL}`} className="text-foreground underline">
            {EMAIL}
          </a>{" "}
          within 30 days of delivery.
        </li>
        <li>Include your order number and the email you used at checkout.</li>
        <li>For damaged, defective or incorrect items, attach a clear photo of the problem.</li>
        <li>We&apos;ll review it and reply with your reprint or refund.</li>
      </ol>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        If your order hasn&apos;t arrived, contact us within 30 days of the
        estimated delivery date. Refunds go back to your original payment
        method.
      </p>

      <h2 className="mt-10 text-lg font-medium">Questions</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Write to{" "}
        <a href={`mailto:${EMAIL}`} className="text-foreground underline">
          {EMAIL}
        </a>{" "}
        and we&apos;ll help.
      </p>
    </div>
  );
}
