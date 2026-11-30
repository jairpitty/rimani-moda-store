import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CyberMondayPopup } from "@/components/CyberMondayPopup";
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CyberMondayPopup />
        </CartProvider>
        <Analytics />
      </body>
    </html>
  );
}
