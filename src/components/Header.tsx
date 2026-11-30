"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

export function Header() {
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-foreground py-2 text-center text-xs font-medium tracking-wide text-background">
        Made to order — every piece ships in 3–7 business days
      </div>
      <div className="border-b border-border bg-background/95 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center" aria-label="Rimani Moda">
            <Image
              src="/rimani-moda-logo.png"
              alt="Rimani Moda"
              width={2172}
              height={724}
              priority
              className="h-8 w-auto sm:h-9"
            />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium sm:flex">
            <Link href="/#heritage" className="transition-colors hover:text-accent">
              Heritage
            </Link>
            <Link href="/#devotional" className="transition-colors hover:text-accent">
              Devotional
            </Link>
            <Link href="/#shop" className="transition-colors hover:text-accent">
              Shop all
            </Link>
          </nav>

          <Link
            href="/cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:border-accent"
            aria-label="Cart"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l.4 2M7 13h10l3.6-8H5.4M7 13L5.4 5M7 13l-1.7 6.8A1 1 0 0 0 6.3 21h11.4a1 1 0 0 0 1-1.2L17 13M9 21a1 1 0 1 0 2 0 1 1 0 0 0-2 0Zm7 0a1 1 0 1 0 2 0 1 1 0 0 0-2 0Z"
              />
            </svg>
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-accent-ink">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
