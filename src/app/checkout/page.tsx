"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Banknote, Lock, ShoppingBag, ArrowRight, MapPin } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import type { AddressDTO } from "@/lib/types";
import { formatPrice, calculateShipping } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [savedAddresses, setSavedAddresses] = useState<AddressDTO[]>([]);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    paymentMethod: "COD" as const,
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-fill user details & load saved addresses when signed in
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name,
      email: prev.email || user.email,
      phone: prev.phone || user.phone || "",
    }));

    (async () => {
      try {
        const res = await fetch("/api/account/addresses", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const list: AddressDTO[] = data.addresses ?? [];
          setSavedAddresses(list);
          const def = list.find((a) => a.isDefault) ?? list[0];
          if (def) {
            setForm((prev) => ({
              ...prev,
              fullName: prev.fullName || def.fullName,
              phone: prev.phone || def.phone,
              address: prev.address || def.street,
              city: prev.city || def.city,
              postalCode: prev.postalCode || def.postalCode,
            }));
          }
        }
      } catch {
        // non-blocking
      }
    })();
  }, [user]);

  const shipping = calculateShipping(subtotal);
  const total = subtotal + shipping;

  const applySavedAddress = (addr: AddressDTO) => {
    setForm((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      address: addr.street,
      city: addr.city,
      postalCode: addr.postalCode,
    }));
    showToast(`Applied "${addr.label}" address`, "info");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            selectedSize: i.selectedSize,
            selectedColor: i.selectedColor,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to place order. Please review your details.");
        return;
      }

      clearCart();
      showToast("Order confirmed! Thank you for shopping with Atelier Noir.");
      router.push(`/order-confirmation/${data.order.orderNumber}`);
    } catch {
      setError("Network error while placing your order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-ivory flex-1 py-20 px-4">
        <div className="bg-white border border-borderline max-w-lg mx-auto py-20 px-8 text-center">
          <ShoppingBag className="h-10 w-10 text-stone mx-auto mb-4" strokeWidth={1.3} />
          <h1 className="font-serif text-3xl text-obsidian mb-2">
            No items to checkout
          </h1>
          <p className="text-sm text-stone mb-8">
            Your shopping bag is currently empty. Add pieces from our collection
            to proceed to checkout.
          </p>
          <Link href="/shop" className="btn-primary">
            Explore Collection
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory flex-1 py-12 lg:py-16">
      <div className="section-container">
        <div className="mb-10 pb-6 border-b border-borderline">
          <p className="eyebrow mb-2">Secure Order Placement</p>
          <h1 className="font-serif text-4xl font-normal text-obsidian">
            Checkout
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          {/* Left: Shipping & Payment Form */}
          <div className="lg:col-span-7 space-y-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-5 py-3.5 text-sm">
                {error}
              </div>
            )}

            {/* Saved addresses picker */}
            {savedAddresses.length > 0 && (
              <div className="bg-white border border-borderline p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-obsidian">
                  <MapPin className="h-4 w-4 text-taupe" />
                  Saved Shipping Addresses
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="text-left border border-borderline hover:border-obsidian p-4 transition-colors"
                    >
                      <p className="text-xs font-medium uppercase tracking-wider text-obsidian">
                        {addr.label}
                      </p>
                      <p className="text-xs text-stone mt-1">{addr.street}</p>
                      <p className="text-xs text-stone">
                        {addr.city}, {addr.postalCode}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shipping details */}
            <div className="bg-white border border-borderline p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-obsidian pb-3 border-b border-borderline">
                Shipping Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="label-editorial">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fullName: e.target.value }))
                    }
                    placeholder="Elena Vance"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-editorial">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    placeholder="elena@example.com"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-editorial">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  placeholder="+1 (555) 234-8910"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-editorial">Shipping Address *</label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, address: e.target.value }))
                  }
                  placeholder="Street address, apartment, suite"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="label-editorial">City *</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, city: e.target.value }))
                    }
                    placeholder="New York"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-editorial">Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={form.postalCode}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, postalCode: e.target.value }))
                    }
                    placeholder="10012"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-editorial">Delivery Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, notes: e.target.value }))
                  }
                  placeholder="Gate code, preferred delivery time..."
                  className="input-field resize-none"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white border border-borderline p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-obsidian pb-3 border-b border-borderline">
                Payment Method
              </h2>

              <label className="flex items-start gap-4 border-2 border-obsidian bg-ivory p-5 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked
                  readOnly
                  className="mt-1 accent-obsidian"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Banknote className="h-4 w-4 text-taupe" />
                    <span className="text-sm font-medium text-obsidian">
                      Cash on Delivery (COD)
                    </span>
                  </div>
                  <p className="text-xs text-stone mt-1.5 leading-relaxed">
                    Pay in cash directly to our courier when your Atelier Noir
                    parcel arrives at your doorstep. No advance payment required.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-5">
            <div className="bg-white border border-borderline p-6 sm:p-8 sticky top-28 space-y-6">
              <h2 className="font-serif text-2xl text-obsidian pb-3 border-b border-borderline">
                Order Summary
              </h2>

              <ul className="divide-y divide-borderline max-h-[360px] overflow-y-auto pr-1">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.selectedSize}-${item.selectedColor}`}
                    className="py-4 flex gap-3.5"
                  >
                    <div className="relative w-16 h-20 bg-mist shrink-0 overflow-hidden">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-obsidian truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-stone mt-0.5">
                        {item.selectedSize} · {item.selectedColor} · Qty{" "}
                        {item.quantity}
                      </p>
                      <p className="text-sm text-obsidian mt-1.5">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="space-y-2.5 pt-4 border-t border-borderline text-sm">
                <div className="flex justify-between text-stone">
                  <span>Subtotal</span>
                  <span className="text-obsidian">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone">
                  <span>Express Shipping</span>
                  <span className="text-obsidian">
                    {shipping === 0 ? "Complimentary" : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-borderline">
                  <span className="text-xs uppercase tracking-editorial font-medium text-obsidian">
                    Total Payable (COD)
                  </span>
                  <span className="text-2xl font-medium text-obsidian">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full h-12"
              >
                <Lock className="h-3.5 w-3.5" />
                {loading ? "Placing Order..." : "Confirm Order"}
              </button>

              {!user && (
                <p className="text-[11px] text-center text-stone">
                  Have an account?{" "}
                  <Link
                    href="/login?redirect=/checkout"
                    className="text-obsidian underline underline-offset-4"
                  >
                    Sign in
                  </Link>{" "}
                  to save this order to your profile.
                </p>
              )}
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
