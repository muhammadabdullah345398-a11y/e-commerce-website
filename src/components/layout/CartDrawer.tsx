"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import {
  formatPrice,
  calculateShipping,
  SHIPPING_FREE_THRESHOLD,
} from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isDrawerOpen) return null;

  const shipping = calculateShipping(subtotal);
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, SHIPPING_FREE_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / SHIPPING_FREE_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-obsidian/50 backdrop-blur-[2px]"
        onClick={closeDrawer}
      />

      {/* Drawer */}
      <aside className="relative w-full max-w-md bg-ivory h-full flex flex-col shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="px-6 py-5 border-b border-borderline flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl text-obsidian">Shopping Bag</h2>
            <p className="text-xs text-stone mt-0.5">
              {itemCount} {itemCount === 1 ? "item" : "items"} selected
            </p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 -mr-2 text-stone hover:text-obsidian transition-colors"
            aria-label="Close shopping bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-sand/40 border-b border-borderline">
            <p className="text-[11px] uppercase tracking-wider text-charcoal mb-2">
              {remainingForFree === 0
                ? "You have unlocked complimentary express shipping"
                : `Add ${formatPrice(remainingForFree)} more for complimentary shipping`}
            </p>
            <div className="h-1 bg-borderline w-full overflow-hidden">
              <div
                className="h-full bg-obsidian transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="h-16 w-16 rounded-full bg-sand/60 flex items-center justify-center mb-5">
                <ShoppingBag className="h-7 w-7 text-stone" strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-xl text-obsidian mb-2">
                Your bag is empty
              </h3>
              <p className="text-sm text-stone max-w-xs mb-7">
                Discover refined essentials from our men&apos;s, women&apos;s, and
                luxury watch collections.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="btn-primary"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-borderline">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.selectedSize}-${item.selectedColor}`}
                  className="py-5 flex gap-4"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeDrawer}
                    className="relative w-20 h-24 bg-mist shrink-0 overflow-hidden"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeDrawer}
                          className="text-sm font-medium text-obsidian hover:text-taupe transition-colors line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            removeItem(
                              item.productId,
                              item.selectedSize,
                              item.selectedColor
                            )
                          }
                          className="text-stone hover:text-red-700 transition-colors p-0.5 shrink-0"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-stone mt-1">
                        Size: {item.selectedSize} &nbsp;·&nbsp; Color:{" "}
                        {item.selectedColor}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-borderline bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.selectedSize,
                              item.selectedColor,
                              item.quantity - 1
                            )
                          }
                          className="p-1.5 text-stone hover:text-obsidian transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-3 text-xs font-medium text-obsidian tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.selectedSize,
                              item.selectedColor,
                              item.quantity + 1
                            )
                          }
                          className="p-1.5 text-stone hover:text-obsidian transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-medium text-obsidian">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </p>
                        {item.originalPrice > item.unitPrice && (
                          <p className="text-[11px] text-stone line-through">
                            {formatPrice(item.originalPrice * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer totals */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-borderline bg-white space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-stone">
                <span>Subtotal</span>
                <span className="text-obsidian">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone">
                <span>Shipping</span>
                <span className="text-obsidian">
                  {shipping === 0 ? "Complimentary" : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between font-medium text-obsidian pt-2 border-t border-borderline">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="btn-primary w-full"
              >
                Proceed to Checkout
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="btn-secondary w-full py-2.5"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
