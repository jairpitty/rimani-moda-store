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
      <P>
        We ship to the 50 United States, Washington D.C. and Canada. We
        can&apos;t ship yet to Puerto Rico, Guam, the U.S. Virgin Islands,
        American Samoa, the Northern Mariana Islands, or military (APO/FPO/DPO)
        addresses.
      </P>

      <H2>Production and delivery times</H2>
      <P>
        Delivery has two stages. Production is the time it takes to make your
        order and hand it to the carrier. Transit is the time the carrier then
        takes to deliver it. Your total wait is both added together.
      </P>
      <UL>
        <li>
          <strong className="font-medium text-foreground">
            Production (until it ships):
          </strong>{" "}
          your order is made after you place it and ships in 3–7 business days.
        </li>
        <li>
          <strong className="font-medium text-foreground">
            Transit within the United States:
          </strong>{" "}
          2–5 business days after it ships for most items. Swimwear and snapback
          hats can take 5–15 business days. Ornaments, Knox Velar items, sports
          bras and yoga shorts can take 7–15 business days.
        </li>
        <li>
          <strong className="font-medium text-foreground">
            Transit to Alaska and Hawaii:
          </strong>{" "}
          can take an additional 7–12 business days.
        </li>
        <li>
          <strong className="font-medium text-foreground">
            Transit to Canada:
          </strong>{" "}
          10–30 business days after it ships for most items. Some items arrive
          faster, in 5–15 business days.
        </li>
      </UL>
      <P>
        For most US orders that means delivery about 5–12 business days after
        you order. These are estimates, not guarantees. Busy periods such as the
        holidays can add time. Business days are Monday to Friday, excluding
        public holidays.
      </P>

      <H2>Shipping cost</H2>
      <P>
        Shipping is one flat &quot;Standard shipping&quot; charge per order. It
        depends on the items in your cart and on whether you&apos;re shipping to
        the United States or Canada. You&apos;ll see the exact amount in your
        cart and again at checkout before you pay. It&apos;s the same for every
        US state, including Alaska and Hawaii, and for every Canadian province.
      </P>
      <UL>
        <li>
          <strong className="font-medium text-foreground">
            One item, United States:
          </strong>{" "}
          $5.35 to $12.19 depending on the product. A crew tee ships for $5.35,
          and hoodies and sweatshirts run about $9 to $11.
        </li>
        <li>
          <strong className="font-medium text-foreground">
            One item, Canada:
          </strong>{" "}
          $3.69 to $17.69 depending on the product. A crew tee ships for $9.69.
        </li>
        <li>
          <strong className="font-medium text-foreground">
            Adding more of the same item:
          </strong>{" "}
          each extra item adds $0.99 to $9.99 in the United States and $1.99 to
          $11.09 to Canada, depending on the product.
        </li>
        <li>
          <strong className="font-medium text-foreground">
            Ornament multi-packs:
          </strong>{" "}
          priced by pack size, up to $24.39 in the United States and $30.89 to
          Canada for the 20-pack.
        </li>
      </UL>
      <P>
        Carts with different products are priced together, so the shipping
        charge isn&apos;t a simple sum of each item&apos;s amount. All amounts
        are in US dollars.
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
