"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { CATEGORIES } from "@/lib/categories";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="m20 20-3.5-3.5" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
      <circle cx="12" cy="8" r="3.5" />
      <path strokeLinecap="round" d="M4.5 20c1.4-3.6 4.4-5.5 7.5-5.5s6.1 1.9 7.5 5.5" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 8h12l-1 12H7L6 8Z" />
      <path strokeLinecap="round" d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export function Header() {
  const { count } = useCart();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="bg-foreground py-2 text-center text-[11px] font-medium tracking-wide text-background sm:text-xs">
        Made to order — every piece ships in 3–7 business days
      </div>
      <div className="border-b border-border">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center" aria-label="Rimani Moda">
            <Image
              src="/rimani-moda-logo.png"
              alt="Rimani Moda"
              width={2172}
              height={724}
              priority
              className="h-7 w-auto sm:h-8"
            />
          </Link>

          <nav className="hidden items-center gap-5 overflow-x-auto text-[13px] font-medium tracking-wide xl:flex">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/collections/${c.slug}`}
                className="whitespace-nowrap text-foreground/80 transition-colors hover:text-foreground"
              >
                {c.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-4">
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen((v) => !v)}
              className="text-foreground/80 transition-colors hover:text-foreground"
            >
              <SearchIcon />
            </button>
            <Link
              href="/account"
              aria-label="Account"
              className="hidden text-foreground/80 transition-colors hover:text-foreground sm:block"
            >
              <AccountIcon />
            </Link>
            <Link
              href="/cart"
              className="relative text-foreground/80 transition-colors hover:text-foreground"
              aria-label="Bag"
            >
              <BagIcon />
              {count > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Compact nav for narrower viewports where the full row doesn't fit */}
        <div className="border-t border-border xl:hidden">
          <div className="container-page flex items-center gap-5 overflow-x-auto py-2.5 text-[13px] font-medium">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/collections/${c.slug}`}
                className="whitespace-nowrap text-foreground/80 transition-colors hover:text-foreground"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-border bg-background">
            <form onSubmit={submitSearch} className="container-page flex items-center gap-3 py-3">
              <SearchIcon />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
              />
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
