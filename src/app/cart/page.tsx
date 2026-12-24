"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import {
  formatPrice,
  calculateShipping,
  SHIPPING_FREE_THRESHOLD,
} from "@/lib/utils";

export default function CartPage() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();

  const shipping = calculateShipping(subtotal);
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, SHIPPING_FREE_THRESHOLD - subtotal);

  return (
    <div className="bg-ivory flex-1 py-12 lg:py-16">
      <div className="section-container">
        <div className="mb-10 pb-6 border-b border-borderline flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Review Your Selection</p>
            <h1 className="font-serif text-4xl font-normal text-obsidian">
              Shopping Bag
            </h1>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs uppercase tracking-editorial text-stone hover:text-red-700 transition-colors"
            >
              Clear Bag
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white border border-borderline py-24 px-6 text-center max-w-xl mx-auto">
            <div className="h-16 w-16 mx-auto rounded-full bg-sand/50 flex items-center justify-center mb-5">
              <ShoppingBag className="h-7 w-7 text-stone" strokeWidth={1.5} />
            </div>
            <h2 className="font-serif text-2xl text-obsidian mb-2">
              Your shopping bag is empty
            </h2>
            <p className="text-sm text-stone mb-8">
              Explore our curated menswear, womenswear, and luxury timepiece
              collections to begin your order.
            </p>
            <Link href="/shop" className="btn-primary">
              Continue Shopping
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Items Table */}
            <div className="lg:col-span-8 space-y-4">
              {remainingForFree > 0 ? (
                <div className="bg-sand/40 border border-borderline px-5 py-3 text-xs text-charcoal">
                  Add <strong>{formatPrice(remainingForFree)}</strong> more to
                  receive complimentary express shipping.
                </div>
              ) : (
                <div className="bg-obsidian text-ivory px-5 py-3 text-xs uppercase tracking-editorial">
                  Complimentary express shipping unlocked
                </div>
              )}

              <div className="bg-white border border-borderline divide-y divide-borderline">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.selectedSize}-${item.selectedColor}`}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      className="relative w-28 h-36 bg-mist shrink-0 overflow-hidden"
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[10px] uppercase tracking-editorial text-stone">
                            {item.categoryName}
                          </p>
                          <Link
                            href={`/products/${item.slug}`}
                            className="font-serif text-xl text-obsidian hover:text-taupe transition-colors"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-stone mt-1.5">
                            Size: <span className="text-obsidian">{item.selectedSize}</span>{" "}
                            &nbsp;·&nbsp; Color:{" "}
                            <span className="text-obsidian">{item.selectedColor}</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeItem(
                              item.productId,
                              item.selectedSize,
                              item.selectedColor
                            )
                          }
                          className="p-1.5 text-stone hover:text-red-700 transition-colors"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <div className="inline-flex items-center border border-borderline bg-ivory">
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
                            className="p-2.5 text-stone hover:text-obsidian"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-4 text-sm font-medium tabular-nums">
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
                            className="p-2.5 text-stone hover:text-obsidian"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-base font-medium text-obsidian">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </p>
                          <p className="text-xs text-stone">
                            {formatPrice(item.unitPrice)} each
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4">
              <div className="bg-white border border-borderline p-7 sticky top-28 space-y-6">
                <h2 className="font-serif text-2xl text-obsidian pb-4 border-b border-borderline">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-stone">
                    <span>Items ({itemCount})</span>
                    <span className="text-obsidian">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-stone">
                    <span>Shipping</span>
                    <span className="text-obsidian">
                      {shipping === 0 ? "Complimentary" : formatPrice(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between text-stone">
                    <span>Payment Method</span>
                    <span className="text-obsidian">Cash on Delivery</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-borderline flex justify-between items-baseline">
                  <span className="text-sm uppercase tracking-editorial text-obsidian font-medium">
                    Total
                  </span>
                  <span className="text-2xl font-medium text-obsidian">
                    {formatPrice(total)}
                  </span>
                </div>

                <Link href="/checkout" className="btn-primary w-full">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/shop"
                  className="block text-center text-xs uppercase tracking-editorial text-stone hover:text-obsidian transition-colors"
                >
                  Continue Shopping
                </Link>

                <div className="pt-4 border-t border-borderline flex items-center gap-2.5 text-xs text-stone">
                  <ShieldCheck className="h-4 w-4 text-taupe shrink-0" />
                  <span>Pay conveniently upon doorstep delivery.</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
