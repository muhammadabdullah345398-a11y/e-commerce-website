"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  DollarSign,
  Package,
  Users,
  ShoppingBag,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import type { OrderStatusType } from "@/lib/types";

interface OverviewData {
  stats: {
    totalSales: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
  };
  statusBreakdown: { status: OrderStatusType; count: number }[];
  lowStockProducts: { id: number; name: string; stock: number; imageUrl: string }[];
  recentOrders: {
    id: number;
    orderNumber: string;
    fullName: string;
    email: string;
    totalAmount: number;
    status: OrderStatusType;
    itemCount: number;
    createdAt: string;
  }[];
}

const STATUS_BADGE: Record<OrderStatusType, string> = {
  PENDING: "bg-sand text-obsidian",
  CONFIRMED: "bg-charcoal text-ivory",
  SHIPPED: "bg-taupe text-ivory",
  DELIVERED: "bg-emerald-900 text-ivory",
  CANCELLED: "bg-red-100 text-red-900",
};

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/overview", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Unable to load dashboard metrics.");
        } else {
          setData(json);
        }
      } catch {
        setError("Network error while loading dashboard.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-sand/50 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-white border border-borderline" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 text-sm">
        {error || "Unable to load overview."}
      </div>
    );
  }

  const metricCards = [
    {
      label: "Total Sales",
      value: formatPrice(data.stats.totalSales),
      icon: DollarSign,
      sub: "Excludes cancelled orders",
    },
    {
      label: "Total Orders",
      value: data.stats.totalOrders.toLocaleString(),
      icon: Package,
      sub: "All-time placed orders",
    },
    {
      label: "Customers",
      value: data.stats.totalCustomers.toLocaleString(),
      icon: Users,
      sub: "Registered accounts",
    },
    {
      label: "Products",
      value: data.stats.totalProducts.toLocaleString(),
      icon: ShoppingBag,
      sub: "Active catalog SKUs",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Performance Snapshot</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-obsidian">
            Dashboard Overview
          </h1>
        </div>
        <Link href="/admin/products" className="btn-primary py-2.5 px-5">
          Manage Products
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {metricCards.map(({ label, value, icon: Icon, sub }) => (
          <div
            key={label}
            className="bg-white border border-borderline p-6 flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-editorial text-stone">
                {label}
              </span>
              <Icon className="h-4 w-4 text-taupe" />
            </div>
            <div>
              <p className="font-serif text-3xl text-obsidian">{value}</p>
              <p className="text-[11px] text-stone mt-1">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-borderline overflow-hidden">
          <div className="px-6 py-5 border-b border-borderline flex items-center justify-between">
            <h2 className="font-serif text-xl text-obsidian">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs uppercase tracking-editorial text-taupe hover:text-obsidian"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-mist text-[10px] uppercase tracking-editorial text-stone">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Items</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {data.recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-stone">
                      No orders placed yet.
                    </td>
                  </tr>
                ) : (
                  data.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-ivory/60">
                      <td className="px-6 py-4 font-mono text-xs text-obsidian">
                        {order.orderNumber}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-obsidian font-medium">
                          {order.fullName}
                        </p>
                        <p className="text-[11px] text-stone">{order.email}</p>
                      </td>
                      <td className="px-6 py-4 text-stone">{order.itemCount}</td>
                      <td className="px-6 py-4 font-medium text-obsidian">
                        {formatPrice(order.totalAmount)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "px-2.5 py-1 text-[10px] uppercase tracking-wider font-medium",
                            STATUS_BADGE[order.status]
                          )}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="lg:col-span-4 space-y-6">
          {/* Status Breakdown */}
          <section className="bg-white border border-borderline p-6 space-y-4">
            <h2 className="font-serif text-xl text-obsidian pb-3 border-b border-borderline">
              Order Status
            </h2>
            <div className="space-y-3">
              {["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map(
                (st) => {
                  const found = data.statusBreakdown.find((s) => s.status === st);
                  const count = found?.count ?? 0;
                  return (
                    <div
                      key={st}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="uppercase tracking-wider text-stone">
                        {st}
                      </span>
                      <span className="font-medium text-obsidian">{count}</span>
                    </div>
                  );
                }
              )}
            </div>
          </section>

          {/* Low Stock Alerts */}
          <section className="bg-white border border-borderline p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-borderline">
              <AlertTriangle className="h-4 w-4 text-taupe" />
              <h2 className="font-serif text-xl text-obsidian">Stock Alerts</h2>
            </div>
            {data.lowStockProducts.length === 0 ? (
              <p className="text-xs text-stone">
                All products are well-stocked (10+ units).
              </p>
            ) : (
              <ul className="space-y-3">
                {data.lowStockProducts.map((p) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <div className="relative h-10 w-10 bg-mist shrink-0 overflow-hidden">
                      <Image
                        src={p.imageUrl}
                        alt={p.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-obsidian truncate">
                        {p.name}
                      </p>
                      <p className="text-[11px] text-taupe">
                        {p.stock === 0 ? "Out of stock" : `${p.stock} remaining`}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
