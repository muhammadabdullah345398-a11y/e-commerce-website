"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

const WISHLIST_STORAGE_KEY = "atelier_noir_wishlist_v1";

interface WishlistContextValue {
  productIds: number[];
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (productId: number, productName?: string) => void;
  count: number;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [productIds, setProductIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setProductIds(parsed.filter((n) => typeof n === "number"));
        }
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(productIds));
    } catch {
      // ignore
    }
  }, [productIds, hydrated]);

  // Sync wishlist with database when signed in
  useEffect(() => {
    if (!user || !hydrated) return;
    (async () => {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.productIds)) {
            setProductIds((prev) =>
              Array.from(new Set([...prev, ...data.productIds]))
            );
          }
        }
      } catch {
        // ignore
      }
    })();
  }, [user?.id, hydrated]);

  const isWishlisted = useCallback(
    (productId: number) => productIds.includes(productId),
    [productIds]
  );

  const toggleWishlist = useCallback(
    (productId: number, productName?: string) => {
      const exists = productIds.includes(productId);
      setProductIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      showToast(
        exists
          ? `Removed ${productName ?? "item"} from wishlist`
          : `Saved ${productName ?? "item"} to wishlist`,
        exists ? "info" : "success"
      );

      if (user) {
        fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        }).catch(() => {});
      }
    },
    [productIds, showToast, user]
  );

  return (
    <WishlistContext.Provider
      value={{
        productIds,
        isWishlisted,
        toggleWishlist,
        count: productIds.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
