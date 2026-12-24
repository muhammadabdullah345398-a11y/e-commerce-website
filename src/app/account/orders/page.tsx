"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Package, User, Heart, Shield, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import type { OrderDTO, OrderStatusType } from "@/lib/types";
import { formatPrice, cn } from "@/lib/utils";

const STATUS_BADGE: Record<OrderStatusType, string> = {
  PENDING: "bg-sand text-obsidian",
  CONFIRMED: "bg-charcoal text-ivory",
  SHIPPED: "bg-taupe text-ivory",
  DELIVERED: "bg-emerald-900 text-ivory",
  CANCELLED: "bg-red-100 text-red-900",
};

export default function MyOrdersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/account/orders");
      return;
    }
    if (!user) return;
    (async () => {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders ?? []);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="bg-ivory flex-1 py-20 text-center text-sm text-stone">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="bg-ivory flex-1 py-12 lg:py-16">
      <div className="section-container">
        <div className="mb-10 pb-6 border-b border-borderline">
          <p className="eyebrow mb-2">Order History</p>
          <h1 className="font-serif text-4xl font-normal text-obsidian">
            My Orders
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="lg:col-span-3 space-y-2">
            <Link
              href="/account"
              className="flex items-center gap-3 px-4 py-3 bg-white border border-borderline text-obsidian hover:border-obsidian text-xs uppercase tracking-editorial transition-colors"
            >
              <User className="h-4 w-4 text-taupe" />
              Profile &amp; Addresses
            </Link>
            <Link
              href="/account/orders"
              className="flex items-center gap-3 px-4 py-3 bg-obsidian text-ivory text-xs uppercase tracking-editorial"
            >
              <Package className="h-4 w-4" />
              My Orders
            </Link>
            <Link
              href="/wishlist"
              className="flex items-center gap-3 px-4 py-3 bg-white border border-borderline text-obsidian hover:border-obsidian text-xs uppercase tracking-editorial transition-colors"
            >
              <Heart className="h-4 w-4 text-taupe" />
              Saved Wishlist
            </Link>
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="flex items-center gap-3 px-4 py-3 bg-sand/50 border border-taupe/40 text-obsidian hover:bg-sand text-xs uppercase tracking-editorial transition-colors"
              >
                <Shield className="h-4 w-4 text-taupe" />
                Admin Dashboard
              </Link>
            )}
          </aside>

          <div className="lg:col-span-9 space-y-5">
            {loading ? (
              <div className="bg-white border border-borderline p-10 text-center text-sm text-stone">
                Retrieving your order history...
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white border border-borderline py-20 px-6 text-center">
                <Package
                  className="h-10 w-10 mx-auto text-stone mb-4"
                  strokeWidth={1.3}
                />
                <h2 className="font-serif text-2xl text-obsidian mb-2">
                  No orders yet
                </h2>
                <p className="text-sm text-stone mb-7">
                  Once you place an order, you can track its fulfillment status
                  right here.
                </p>
                <Link href="/shop" className="btn-primary">
                  Start Shopping
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-white border border-borderline p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-borderline">
                    <div className="flex flex-wrap items-center gap-6 text-xs">
                      <div>
                        <span className="text-stone uppercase tracking-wider block">
                          Order #
                        </span>
                        <span className="font-mono font-medium text-obsidian">
                          {order.orderNumber}
                        </span>
                      </div>
                      <div>
                        <span className="text-stone uppercase tracking-wider block">
                          Placed On
                        </span>
                        <span className="text-obsidian">
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <div>
                        <span className="text-stone uppercase tracking-wider block">
                          Total
                        </span>
                        <span className="font-medium text-obsidian">
                          {formatPrice(order.totalAmount)}
                        </span>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "px-3 py-1 text-[10px] font-medium uppercase tracking-editorial",
                        STATUS_BADGE[order.status]
                      )}
                    >
                      {order.status}
                    </span>
                  </div>

                  <ul className="divide-y divide-borderline/60">
                    {order.items.map((item) => (
                      <li key={item.id} className="py-3 flex items-center gap-4">
                        <div className="relative w-14 h-16 bg-mist shrink-0 overflow-hidden">
                          <Image
                            src={item.productImage}
                            alt={item.productName}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-obsidian truncate">
                            {item.productName}
                          </p>
                          <p className="text-xs text-stone">
                            {item.selectedSize ?? "Standard"} ·{" "}
                            {item.selectedColor ?? "Default"} · Qty{" "}
                            {item.quantity}
                          </p>
                        </div>
                        <p className="text-sm text-obsidian">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </p>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center justify-between pt-3 border-t border-borderline text-xs text-stone">
                    <span>
                      Cash on Delivery · {order.city}, {order.postalCode}
                    </span>
                    <Link
                      href={`/order-confirmation/${order.orderNumber}`}
                      className="text-obsidian underline underline-offset-4 hover:text-taupe"
                    >
                      View Receipt
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
