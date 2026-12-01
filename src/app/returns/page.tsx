import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description:
    "Rimani Moda shipping and returns policy: made-to-order production and delivery times, shipping cost, and free reprint or refund for damaged, defective or incorrect items reported within 30 days of delivery.",
  alternates: { canonical: "/returns" },
};

const EMAIL = "support@rimanimoda.net";

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-10 text-lg font-medium">{children}</h2>;
}
function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 text-sm leading-relaxed text-muted">{children}</p>;
}
function UL({ children }: { children: React.ReactNode }) {
  return (
    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
      {children}
    </ul>
  );
}
function Mail() {
  return (
    <a href={`mailto:${EMAIL}`} className="text-foreground underline">
      {EMAIL}
    </a>
  );
}

export default function ShippingReturnsPage() {
  return (
    <div className="container-page max-w-2xl py-16 sm:py-20">
      <h1 className="text-2xl tracking-tight sm:text-3xl">Shipping &amp; Returns</h1>
      <P>
        Every Rimani Moda piece is made to order just for you. That&apos;s why
        production, shipping and returns work a little differently from a
        regular store. Here&apos;s everything in one place.
      </P>

      <h2 className="mt-12 text-xl font-medium">Shipping</h2>

      <H2>Where we ship</H2>
      <P>We ship to the United States and Canada.</P>

      <H2>Processing and delivery times</H2>
      <UL>
        <li>
          <strong className="font-medium text-foreground">Production:</strong>{" "}
          your order is made after you place it and ships in 3–7 business days.
        </li>
        <li>
          <strong className="font-medium text-foreground">
            Delivery within the United States:
          </strong>{" "}
          typically 2–5 business days after it ships, so most US orders arrive
          about 5–12 business days after ordering.
        </li>
        <li>
          <strong className="font-medium text-foreground">
            Delivery to Canada:
          </strong>{" "}
          typically 10–30 business days after it ships.
        </li>
      </UL>
      <P>
        These are estimates. Busy periods such as the holidays can add time.
        Business days are Monday to Friday, excluding public holidays.
      </P>

      <H2>Shipping cost</H2>
      <P>
        Shipping is charged at standard rates based on the items in your order
        and where they&apos;re going. You&apos;ll see the exact shipping cost
        in your cart and at checkout before you pay.
      </P>

      <H2>Tracking and multiple packages</H2>
      <P>
        You&apos;ll get an email with tracking as soon as your order ships.
        Items made at different locations can ship separately, so a large
        order may arrive in more than one package.
      </P>

      <h2 className="mt-14 text-xl font-medium">Returns &amp; Refunds</h2>
      <P>
        Because each piece is made to order, we don&apos;t accept returns or
        exchanges for change of mind. If something is wrong with your order,
        we&apos;ll make it right.
      </P>

      <H2>What we cover</H2>
      <P>
        We&apos;ll send a free reprint or issue a refund — your choice — if
        your order arrives:
      </P>
      <UL>
        <li>Damaged</li>
        <li>Defective, or with a print or manufacturing flaw (faded, smudged or misprinted)</li>
        <li>Not what you ordered (wrong item, design, size or color shipped)</li>
        <li>Lost, with tracking showing it never arrived</li>
      </UL>
      <P>You don&apos;t need to send the item back.</P>

      <H2>What we can&apos;t cover</H2>
      <UL>
        <li>Change of mind, or ordering the wrong size or color</li>
        <li>An incorrect or incomplete shipping address entered at checkout</li>
        <li>Normal wear, or damage after delivery from washing or use</li>
      </UL>
      <P>
        Please check the size information on the product page before you
        order.
      </P>

      <H2>How to request a reprint or refund</H2>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-muted">
        <li>
          Email <Mail /> within 30 days of delivery. If your order never
          arrived, email us within 30 days of the estimated delivery date.
        </li>
        <li>Include your order number and the email you used at checkout.</li>
        <li>For damaged, defective or incorrect items, attach a clear photo of the problem.</li>
        <li>We&apos;ll review it and reply with your reprint or refund.</li>
      </ol>
      <P>
        The 30-day window starts on the delivery date, so it never ends before
        your order has arrived.
      </P>

      <H2>Processing times for returns</H2>
      <UL>
        <li>
          <strong className="font-medium text-foreground">We reply:</strong>{" "}
          within 2 business days of your email.
        </li>
        <li>
          <strong className="font-medium text-foreground">Refunds:</strong>{" "}
          returned to your original payment method once approved, usually
          within 5–10 business days depending on your bank.
        </li>
        <li>
          <strong className="font-medium text-foreground">Reprints:</strong>{" "}
          made and shipped within 3–7 business days of approval, then
          delivered in the same time frames listed above.
        </li>
      </UL>

      <H2>Questions</H2>
      <P>
        Write to <Mail /> and we&apos;ll help.
      </P>
    </div>
  );
}
