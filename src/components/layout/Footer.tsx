"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Facebook, Twitter, Youtube, MapPin, Mail, Phone } from "lucide-react";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="bg-obsidian text-ivory border-t border-charcoal">
      <div className="section-container py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              className="font-serif text-2xl tracking-[0.22em] uppercase inline-block"
            >
              Atelier Noir
            </Link>
            <p className="text-sm text-ivory/65 leading-relaxed max-w-sm">
              Timeless menswear, refined womenswear, and precision minimalist
              watches crafted in enduring neutral tones.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { icon: Instagram, label: "Instagram", href: "https://instagram.com" },
                { icon: Facebook, label: "Facebook", href: "https://facebook.com" },
                { icon: Twitter, label: "Twitter", href: "https://twitter.com" },
                { icon: Youtube, label: "YouTube", href: "https://youtube.com" },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="h-9 w-9 border border-ivory/20 flex items-center justify-center text-ivory/75 hover:border-taupe hover:text-taupe transition-colors"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.6} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop links */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-medium uppercase tracking-editorial text-taupe mb-5">
              Collections
            </h4>
            <ul className="space-y-3 text-sm text-ivory/70">
              <li>
                <Link href="/shop/men" className="hover:text-ivory transition-colors">
                  Men&apos;s Clothing
                </Link>
              </li>
              <li>
                <Link href="/shop/women" className="hover:text-ivory transition-colors">
                  Women&apos;s Clothing
                </Link>
              </li>
              <li>
                <Link href="/shop/watches" className="hover:text-ivory transition-colors">
                  Watches
                </Link>
              </li>
              <li>
                <Link
                  href="/shop/new-arrivals"
                  className="hover:text-ivory transition-colors"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-ivory transition-colors">
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-medium uppercase tracking-editorial text-taupe mb-5">
              Client Services
            </h4>
            <ul className="space-y-3 text-sm text-ivory/70">
              <li>
                <Link href="/account" className="hover:text-ivory transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  href="/account/orders"
                  className="hover:text-ivory transition-colors"
                >
                  Track Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-ivory transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-ivory transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-ivory transition-colors">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact details */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-medium uppercase tracking-editorial text-taupe mb-5">
              Flagship Atelier
            </h4>
            <ul className="space-y-3.5 text-sm text-ivory/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-taupe shrink-0 mt-0.5" />
                <span>428 Mercer Street, SoHo, New York, NY 10012</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-taupe shrink-0" />
                <span>+1 (555) 019-2834</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-taupe shrink-0" />
                <span>concierge@ateliernoir.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-7 border-t border-charcoal flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/50">
          <p>© {new Date().getFullYear()} Atelier Noir. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Cash on Delivery Available</span>
            <span className="hidden sm:inline">·</span>
            <span>30-Day Complimentary Returns</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
