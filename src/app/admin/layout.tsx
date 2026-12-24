"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  FolderTree,
  Package,
  Users,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-obsidian text-ivory">
      <div className="px-6 h-[72px] flex items-center justify-between border-b border-charcoal">
        <div>
          <Link
            href="/admin"
            className="font-serif text-lg tracking-[0.2em] uppercase block"
          >
            Atelier Noir
          </Link>
          <span className="text-[10px] uppercase tracking-luxury text-taupe">
            Admin Console
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-ivory/70 hover:text-ivory"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-editorial transition-colors",
                active
                  ? "bg-taupe text-obsidian font-medium"
                  : "text-ivory/70 hover:bg-charcoal hover:text-ivory"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-charcoal space-y-2">
        {user && (
          <div className="px-3 py-2 text-xs">
            <p className="font-medium text-ivory truncate">{user.name}</p>
            <p className="text-[11px] text-ivory/50 truncate">{user.email}</p>
          </div>
        )}
        <Link
          href="/"
          className="flex items-center gap-2.5 px-3 py-2.5 text-xs uppercase tracking-wider text-ivory/70 hover:text-ivory hover:bg-charcoal transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs uppercase tracking-wider text-ivory/70 hover:text-red-300 hover:bg-charcoal transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-ivory">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-obsidian/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 h-full animate-slide-in-left">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[72px] bg-white border-b border-borderline px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-obsidian"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-xs uppercase tracking-editorial text-stone">
              Atelier Noir Management
            </p>
          </div>
          <Link
            href="/"
            className="text-xs uppercase tracking-editorial text-obsidian hover:text-taupe transition-colors hidden sm:inline-flex items-center gap-1.5"
          >
            Live Store
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-[1400px] w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
