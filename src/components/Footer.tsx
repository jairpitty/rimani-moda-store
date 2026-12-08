import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container-page grid gap-10 py-14 text-sm sm:grid-cols-3 lg:grid-cols-4">
        <div>
          <p className="text-base font-semibold tracking-tight">RIMANI MODA</p>
          <p className="mt-3 max-w-xs text-muted">Wear Your Culture.</p>
        </div>

        <div>
          <p className="font-medium">Shop</p>
          <ul className="mt-3 space-y-2 text-muted">
            {CATEGORIES.slice(0, 5).map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} className="hover:text-foreground">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-medium">Help</p>
          <ul className="mt-3 space-y-2 text-muted">
            <li>
              <Link href="/account" className="hover:text-foreground">
                Order status
              </Link>
            </li>
            <li>
              <Link href="/returns" className="hover:text-foreground">
                Shipping &amp; Returns
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-foreground">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-foreground">
                About
              </Link>
            </li>
            <li>
              <a href="tel:+17134893538" className="hover:text-foreground">
                (713) 489-3538
              </a>
            </li>
            <li>
              <a href="mailto:support@rimanimoda.net" className="hover:text-foreground">
                support@rimanimoda.net
              </a>
            </li>
            <li className="pt-1">Made to order, shipped in 3–7 business days.</li>
          </ul>
        </div>

        <div>
          <p className="font-medium">Stay in touch</p>
          <p className="mt-3 text-muted">
            New drops and offers — sign up below or at the bottom of any page.
          </p>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Rimani Moda. All rights reserved.</p>
          <p>Rimani Technologies</p>
        </div>
      </div>
    </footer>
  );
}
