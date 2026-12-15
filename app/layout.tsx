
import type { Metadata } from "next";
import { Geist, Geist_Mono, Barlow_Condensed, League_Gothic } from "next/font/google";
import Link from "next/link";
import Image from "next/image";
import MobileMenu from "./components/mobile-menu";
import { CartButton, CartProvider } from "./components/cart-drawer";
import { products } from "./products/products";
import { getShopifyStoreDomain } from "@/lib/shopify-store-domain";
import Footer from "./components/footer";
import AccessibilityMenu from "./components/accessibility-menu";
import { applySavedSettingsScript } from "./components/accessibility-settings";
import ConveyorTrack from "./components/conveyor-track";
import "./globals.css";
import "leaflet/dist/leaflet.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

const leagueGothic = League_Gothic({
  variable: "--font-league-gothic",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MoreDip",
  description: "MoreDip",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const shopifyDomain = getShopifyStoreDomain();
  const cartProducts = products.flatMap((product) => product.variants.map((variant) => ({
    ...variant,
    name: product.name,
    image: product.image,
  })));

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${barlowCondensed.variable} ${leagueGothic.variable} h-full antialiased`}
      /* The accessibility script below adds classes before React loads */
      suppressHydrationWarning
    >
      <head>
        {/* Apply saved accessibility settings before the page paints */}
        <script dangerouslySetInnerHTML={{ __html: applySavedSettingsScript }} />
      </head>
      <body className="flex min-h-screen w-full min-w-0 flex-col overflow-x-clip">
        <CartProvider shopifyDomain={shopifyDomain} products={cartProducts}>
          <header className="site-header">
            {/* Left navigation */}
            <nav className="nav-left" aria-label="Left navigation">
              <MobileMenu />
              <Link href="/products" className="desktop-only">Products</Link>
              <Link href="/waitlist" className="desktop-only">Join the Waitlist</Link>
            </nav>

            {/* Center logo */}
            <Link href="/" className="site-logo">
              <Image
                src="/images/MOREDIPLogoColors-07.png"
                alt="MoreDip"
                width={180}
                height={70}
                priority
                className="logo-image"
              />
            </Link>

            {/* Right navigation */}
            <nav className="nav-right" aria-label="Right navigation">
              <Link href="/about" className="desktop-only">About</Link>
              <CartButton className="cursor-pointer" showCount />
            </nav>

            {/* Announcement bar */}
            <div className="announcement-bar">
              <ConveyorTrack className="announcement-track">
                {[0, 1].map((group) => (
                  <div
                    className="announcement-group"
                    key={group}
                    aria-hidden={group === 1}
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <span key={i}>
                        21G OF PROTEIN PER SERVING.
                      </span>
                    ))}
                  </div>
                ))}
              </ConveyorTrack>
            </div>
          </header>

          <main className="w-full min-w-0 flex-1">
            {children}
          </main>

          <Footer />

          <AccessibilityMenu />
        </CartProvider>
      </body>
    </html>
  );
}
