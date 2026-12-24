"use client";

import React, { useEffect, useState } from "react";
import { formatPrice, cn } from "@/lib/utils";

interface CustomerRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/customers", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setCustomers(data.customers ?? []);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-7">
      <div>
        <p className="eyebrow mb-1">Client Directory</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-obsidian">
          Customers
        </h1>
      </div>

      <div className="bg-white border border-borderline overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-mist text-[10px] uppercase tracking-editorial text-stone">
              <tr>
                <th className="px-6 py-3.5">Client</th>
                <th className="px-6 py-3.5">Phone</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Orders</th>
                <th className="px-6 py-3.5">Total Spent</th>
                <th className="px-6 py-3.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone">
                    No registered users found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-ivory/50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-obsidian">{c.name}</p>
                      <p className="text-[11px] text-stone">{c.email}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-stone">
                      {c.phone || "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          "px-2.5 py-1 text-[10px] uppercase tracking-wider font-medium",
                          c.role === "ADMIN"
                            ? "bg-obsidian text-ivory"
                            : "bg-sand text-obsidian"
                        )}
                      >
                        {c.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-obsidian">{c.orderCount}</td>
                    <td className="px-6 py-4 font-medium text-obsidian">
                      {formatPrice(c.totalSpent)}
                    </td>
                    <td className="px-6 py-4 text-xs text-stone">
                      {new Date(c.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
