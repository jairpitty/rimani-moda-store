import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CyberMondayPopup } from "@/components/CyberMondayPopup";

export const metadata: Metadata = {
  metadataBase: new URL("https://rimanimoda.net"),
  title: {
    default: "Rimani Moda — Streetwear & Apparel",
    template: "%s | Rimani Moda",
  },
  description:
    "Rimani Moda — original streetwear and apparel, printed and shipped on demand.",
  openGraph: {
    type: "website",
    siteName: "Rimani Moda",
  },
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
      </body>
    </html>
  );
}
