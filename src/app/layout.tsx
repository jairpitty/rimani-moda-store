import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL("https://rimanimoda.net"),
  title: {
    default: "Rimani Moda — Streetwear & Apparel",
    template: "%s | Rimani Moda",
  },
  description:
    "Rimani Moda — original streetwear and apparel, printed and shipped on demand.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Rimani Moda",
    url: "https://rimanimoda.net",
  },
  twitter: { card: "summary_large_image" },
  // Pinterest domain verification (claims rimanimoda.net for the catalog).
  other: { "p:domain_verify": "b1c17cc4e0f0c1ab9a314bb5047bb774" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
        <Analytics />
      </body>
    </html>
  );
}
