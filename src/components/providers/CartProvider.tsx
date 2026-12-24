"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItemLocal } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

const CART_STORAGE_KEY = "atelier_noir_cart_v1";

interface CartContextValue {
  items: CartItemLocal[];
  itemCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItemLocal, openCart?: boolean) => void;
  removeItem: (productId: number, selectedSize: string, selectedColor: string) => void;
  updateQuantity: (
    productId: number,
    selectedSize: string,
    selectedColor: string,
    quantity: number
  ) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<CartItemLocal[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Hydrate cart from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage whenever cart changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items, hydrated]);

  // Sync cart with MySQL database when user signs in
  useEffect(() => {
    if (!user || !hydrated) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "sync", items }),
        });
        if (res.ok && active) {
          const data = await res.json();
          if (Array.isArray(data.items) && data.items.length > 0) {
            setItems(data.items);
          }
        }
      } catch {
        // gracefully keep local cart if DB unreachable
      }
    })();
    return () => {
      active = false;
    };
    // Only run on user identity change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, hydrated]);

  const syncRemote = useCallback(
    async (payload: Record<string, unknown>) => {
      if (!user) return;
      try {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {
        // non-blocking
      }
    },
    [user]
  );

  const addItem = useCallback(
    (incoming: CartItemLocal, openCart = true) => {
      setItems((prev) => {
        const idx = prev.findIndex(
          (i) =>
            i.productId === incoming.productId &&
            i.selectedSize === incoming.selectedSize &&
            i.selectedColor === incoming.selectedColor
        );
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(
            updated[idx].stock || 99,
            updated[idx].quantity + incoming.quantity
          );
          updated[idx] = { ...updated[idx], quantity: nextQty };
          return updated;
        }
        return [
          ...prev,
          {
            ...incoming,
            quantity: Math.min(incoming.stock || 99, Math.max(1, incoming.quantity)),
          },
        ];
      });
      syncRemote({
        action: "add",
        productId: incoming.productId,
        selectedSize: incoming.selectedSize,
        selectedColor: incoming.selectedColor,
        quantity: incoming.quantity,
      });
      showToast(`Added ${incoming.name} to your bag`);
      if (openCart) setIsDrawerOpen(true);
    },
    [showToast, syncRemote]
  );

  const removeItem = useCallback(
    (productId: number, selectedSize: string, selectedColor: string) => {
      setItems((prev) =>
        prev.filter(
          (i) =>
            !(
              i.productId === productId &&
              i.selectedSize === selectedSize &&
              i.selectedColor === selectedColor
            )
        )
      );
      syncRemote({
        action: "remove",
        productId,
        selectedSize,
        selectedColor,
      });
      showToast("Item removed from bag", "info");
    },
    [showToast, syncRemote]
  );

  const updateQuantity = useCallback(
    (
      productId: number,
      selectedSize: string,
      selectedColor: string,
      quantity: number
    ) => {
      if (quantity <= 0) {
        removeItem(productId, selectedSize, selectedColor);
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          i.productId === productId &&
          i.selectedSize === selectedSize &&
          i.selectedColor === selectedColor
            ? { ...i, quantity: Math.min(i.stock || 99, quantity) }
            : i
        )
      );
      syncRemote({
        action: "update",
        productId,
        selectedSize,
        selectedColor,
        quantity,
      });
    },
    [removeItem, syncRemote]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    syncRemote({ action: "clear" });
  }, [syncRemote]);

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
