"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  User,
  Heart,
  Menu,
  X,
  LogOut,
  Shield,
  Package,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop/men", label: "Men" },
  { href: "/shop/women", label: "Women" },
  { href: "/shop/watches", label: "Watches" },
  { href: "/shop/new-arrivals", label: "New Arrivals" },
  { href: "/contact", label: "Contact Us" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openDrawer } = useCart();
  const { user, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  const handleLogout = async () => {
    await logout();
    setAccountOpen(false);
    router.push("/");
    router.refresh();
  };

  // Hide storefront navbar inside /admin (admin has its own dedicated shell)
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-obsidian text-ivory text-[11px] tracking-editorial uppercase">
        <div className="section-container py-2.5 flex items-center justify-center gap-3 text-center">
          <span className="hidden sm:inline text-taupe">Seasonal Offer</span>
          <span className="hidden sm:inline text-stone/60">|</span>
          <span>
            Complimentary Express Shipping on Orders Over $150 — Up to 25% Off Selected Pieces
          </span>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-300 border-b",
          scrolled
            ? "bg-white/95 backdrop-blur-md border-borderline shadow-sm"
            : "bg-ivory border-borderline/80"
        )}
      >
        <div className="section-container h-[72px] flex items-center justify-between gap-4">
          {/* Mobile menu toggle */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 text-obsidian hover:text-taupe transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          {/* Brand Logo */}
          <Link
            href="/"
            className="font-serif text-xl sm:text-2xl tracking-[0.22em] text-obsidian uppercase shrink-0"
          >
            Atelier Noir
          </Link>

          {/* Desktop Nav Links */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "group relative text-[11px] uppercase tracking-editorial transition-colors py-1",
                    active
                      ? "text-obsidian font-medium"
                      : "text-stone hover:text-obsidian"
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute bottom-0 left-0 h-[1px] bg-obsidian transition-all duration-300",
                      active ? "w-full" : "w-0 group-hover:w-full"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Search toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="p-2 text-obsidian hover:text-taupe transition-colors"
              aria-label="Search products"
            >
              {searchOpen ? (
                <X className="h-[19px] w-[19px]" />
              ) : (
                <Search className="h-[19px] w-[19px]" />
              )}
            </button>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative p-2 text-obsidian hover:text-taupe transition-colors hidden sm:inline-flex"
              aria-label="Wishlist"
            >
              <Heart className="h-[19px] w-[19px]" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-taupe text-ivory text-[10px] font-medium flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Account dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                className="p-2 text-obsidian hover:text-taupe transition-colors flex items-center gap-1.5"
                aria-label="Account"
              >
                <User className="h-[19px] w-[19px]" />
                {user && (
                  <span className="hidden xl:inline text-[11px] uppercase tracking-wider text-stone">
                    {user.name.split(" ")[0]}
                  </span>
                )}
              </button>

              {accountOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setAccountOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-borderline shadow-lg z-40 py-2">
                    {user ? (
                      <>
                        <div className="px-4 py-2.5 border-b border-borderline">
                          <p className="text-xs font-medium text-obsidian truncate">
                            {user.name}
                          </p>
                          <p className="text-[11px] text-stone truncate">
                            {user.email}
                          </p>
                        </div>
                        <Link
                          href="/account"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-obsidian hover:bg-mist transition-colors"
                        >
                          <User className="h-3.5 w-3.5 text-stone" />
                          My Profile
                        </Link>
                        <Link
                          href="/account/orders"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-obsidian hover:bg-mist transition-colors"
                        >
                          <Package className="h-3.5 w-3.5 text-stone" />
                          My Orders
                        </Link>
                        <Link
                          href="/wishlist"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-obsidian hover:bg-mist transition-colors"
                        >
                          <Heart className="h-3.5 w-3.5 text-stone" />
                          Wishlist ({wishlistCount})
                        </Link>
                        {user.role === "ADMIN" && (
                          <Link
                            href="/admin"
                            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-taupe hover:bg-mist transition-colors border-t border-borderline"
                          >
                            <Shield className="h-3.5 w-3.5" />
                            Admin Dashboard
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-stone hover:text-obsidian hover:bg-mist transition-colors border-t border-borderline"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Sign Out
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/login"
                          className="block px-4 py-2.5 text-xs font-medium text-obsidian hover:bg-mist transition-colors"
                        >
                          Sign In
                        </Link>
                        <Link
                          href="/register"
                          className="block px-4 py-2.5 text-xs text-stone hover:text-obsidian hover:bg-mist transition-colors"
                        >
                          Create Account
                        </Link>
                        <Link
                          href="/wishlist"
                          className="block px-4 py-2.5 text-xs text-stone hover:text-obsidian hover:bg-mist transition-colors border-t border-borderline"
                        >
                          Saved Wishlist ({wishlistCount})
                        </Link>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Shopping Cart */}
            <button
              type="button"
              onClick={openDrawer}
              className="relative p-2 -mr-2 text-obsidian hover:text-taupe transition-colors"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="h-[19px] w-[19px]" />
              {itemCount > 0 && (
                <span className="absolute top-1 right-0 h-4 min-w-[16px] px-1 rounded-full bg-obsidian text-ivory text-[10px] font-medium flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-borderline bg-white animate-fade-up">
            <form
              onSubmit={handleSearch}
              className="section-container py-4 flex items-center gap-3"
            >
              <Search className="h-4 w-4 text-stone shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search men's hoodies, dresses, kurtis, luxury watches..."
                autoFocus
                className="flex-1 bg-transparent text-sm text-obsidian placeholder:text-stone/70 focus:outline-none py-1"
              />
              <button type="submit" className="btn-primary py-2.5 px-5">
                Search
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-obsidian/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[310px] max-w-[85vw] h-full bg-ivory flex flex-col animate-slide-in-left shadow-2xl">
            <div className="flex items-center justify-between px-6 h-[72px] border-b border-borderline">
              <span className="font-serif text-lg tracking-[0.2em] uppercase">
                Atelier Noir
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 -mr-2 text-obsidian"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSearch}
              className="px-6 py-4 border-b border-borderline"
            >
              <div className="flex items-center border border-borderline bg-white px-3">
                <Search className="h-4 w-4 text-stone shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search collection..."
                  className="w-full py-2.5 px-2.5 text-sm bg-transparent focus:outline-none"
                />
              </div>
            </form>

            <nav className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="py-3 text-xs uppercase tracking-editorial text-obsidian hover:text-taupe border-b border-borderline/60 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/shop"
                className="py-3 text-xs uppercase tracking-editorial text-obsidian hover:text-taupe border-b border-borderline/60 transition-colors"
              >
                All Products
              </Link>
              <Link
                href="/wishlist"
                className="py-3 text-xs uppercase tracking-editorial text-obsidian hover:text-taupe border-b border-borderline/60 transition-colors"
              >
                Wishlist ({wishlistCount})
              </Link>
            </nav>

            <div className="p-6 border-t border-borderline bg-sand/30 flex flex-col gap-2.5">
              {user ? (
                <>
                  <Link href="/account" className="btn-secondary w-full py-2.5">
                    My Account
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link href="/admin" className="btn-primary w-full py-2.5">
                      Admin Dashboard
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-primary w-full py-2.5">
                    Sign In
                  </Link>
                  <Link href="/register" className="btn-secondary w-full py-2.5">
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
