import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "ATELIER NOIR — Modern Luxury Fashion & Watches",
    template: "%s | ATELIER NOIR",
  },
  description:
    "Discover timeless men's clothing, refined women's apparel, and minimalist luxury watches crafted in neutral black, ivory, and beige tones.",
  keywords: [
    "luxury fashion",
    "men's clothing",
    "women's clothing",
    "watches",
    "minimalist wardrobe",
    "kurti",
    "denim jeans",
    "atelier noir",
  ],
  openGraph: {
    title: "ATELIER NOIR — Modern Luxury Fashion & Watches",
    description:
      "Timeless silhouettes for men, women, and precision minimalist timepieces.",
    type: "website",
    locale: "en_US",
    siteName: "ATELIER NOIR",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-ivory text-obsidian overflow-x-hidden">
        <AppProviders>
          <Navbar />
          <CartDrawer />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
