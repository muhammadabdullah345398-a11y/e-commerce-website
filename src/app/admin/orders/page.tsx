"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { OrderDTO, OrderStatusType } from "@/lib/types";
import { formatPrice, cn } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

const STATUSES: OrderStatusType[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const STATUS_BADGE: Record<OrderStatusType, string> = {
  PENDING: "bg-sand text-obsidian",
  CONFIRMED: "bg-charcoal text-ivory",
  SHIPPED: "bg-taupe text-ivory",
  DELIVERED: "bg-emerald-900 text-ivory",
  CANCELLED: "bg-red-100 text-red-900",
};

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: number, status: OrderStatusType) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
      showToast(`Order marked as ${status}.`);
    } else {
      const data = await res.json();
      showToast(data.error || "Unable to update order status.", "error");
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="eyebrow mb-1">Fulfillment Operations</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-obsidian">
          Customer Orders
        </h1>
      </div>

      <div className="bg-white border border-borderline overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-mist text-[10px] uppercase tracking-editorial text-stone">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Destination</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-stone">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-stone">
                    No customer orders recorded yet.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <React.Fragment key={order.id}>
                    <tr className="hover:bg-ivory/50">
                      <td className="px-5 py-4 font-mono text-xs text-obsidian">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-obsidian">
                          {order.fullName}
                        </p>
                        <p className="text-[11px] text-stone">{order.email}</p>
                        <p className="text-[11px] text-stone">{order.phone}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-stone">
                        {order.city}, {order.postalCode}
                      </td>
                      <td className="px-5 py-4 font-medium text-obsidian">
                        {formatPrice(order.totalAmount)}
                        <span className="block text-[10px] text-stone font-normal">
                          COD
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-stone whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as OrderStatusType
                            )
                          }
                          className={cn(
                            "px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-wider border border-transparent focus:border-obsidian focus:outline-none cursor-pointer",
                            STATUS_BADGE[order.status]
                          )}
                        >
                          {STATUSES.map((st) => (
                            <option
                              key={st}
                              value={st}
                              className="bg-white text-obsidian"
                            >
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(
                              expandedId === order.id ? null : order.id
                            )
                          }
                          className="text-xs uppercase tracking-wider text-taupe hover:text-obsidian"
                        >
                          {expandedId === order.id ? "Hide" : "Items"}
                        </button>
                      </td>
                    </tr>

                    {expandedId === order.id && (
                      <tr className="bg-ivory/70">
                        <td colSpan={7} className="px-6 py-4">
                          <div className="space-y-2 text-xs">
                            <p className="text-stone">
                              <strong className="text-obsidian">
                                Shipping Address:
                              </strong>{" "}
                              {order.address}, {order.city} {order.postalCode}
                              {order.notes ? ` · Note: ${order.notes}` : ""}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                              {order.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="bg-white border border-borderline p-3 flex justify-between gap-2"
                                >
                                  <div className="min-w-0">
                                    <p className="font-medium text-obsidian truncate">
                                      {item.productName}
                                    </p>
                                    <p className="text-[11px] text-stone">
                                      {item.selectedSize ?? "Standard"} ·{" "}
                                      {item.selectedColor ?? "Default"} · Qty{" "}
                                      {item.quantity}
                                    </p>
                                  </div>
                                  <span className="font-medium text-obsidian shrink-0">
                                    {formatPrice(item.unitPrice * item.quantity)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
