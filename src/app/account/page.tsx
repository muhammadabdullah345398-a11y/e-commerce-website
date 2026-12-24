"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Package,
  MapPin,
  LogOut,
  Plus,
  Trash2,
  Shield,
  Heart,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import type { AddressDTO } from "@/lib/types";

export default function AccountPage() {
  const router = useRouter();
  const { user, loading: authLoading, setUser, logout } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState<AddressDTO[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    street: "",
    city: "",
    postalCode: "",
    country: "United States",
    isDefault: false,
  });

  const loadAddresses = useCallback(async () => {
    const res = await fetch("/api/account/addresses", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAddresses(data.addresses ?? []);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/account");
      return;
    }
    if (user) {
      setProfileForm({ name: user.name, phone: user.phone ?? "" });
      setAddrForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name,
        phone: prev.phone || user.phone || "",
      }));
      loadAddresses();
    }
  }, [user, authLoading, router, loadAddresses]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to update profile.", "error");
        return;
      }
      setUser(data.user);
      showToast("Profile updated.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Unable to save address.", "error");
      return;
    }
    showToast("Address saved.");
    setShowAddForm(false);
    setAddrForm({
      label: "Home",
      fullName: user?.name ?? "",
      phone: user?.phone ?? "",
      street: "",
      city: "",
      postalCode: "",
      country: "United States",
      isDefault: false,
    });
    loadAddresses();
  };

  const handleDeleteAddress = async (id: number) => {
    const res = await fetch(`/api/account/addresses?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast("Address removed.", "info");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  if (authLoading || !user) {
    return (
      <div className="bg-ivory flex-1 py-20 text-center text-sm text-stone">
        Loading your account...
      </div>
    );
  }

  return (
    <div className="bg-ivory flex-1 py-12 lg:py-16">
      <div className="section-container">
        <div className="mb-10 pb-6 border-b border-borderline flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Client Portal</p>
            <h1 className="font-serif text-4xl font-normal text-obsidian">
              Welcome, {user.name.split(" ")[0]}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-stone hover:text-obsidian transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sidebar */}
          <aside className="lg:col-span-3 space-y-2">
            <Link
              href="/account"
              className="flex items-center gap-3 px-4 py-3 bg-obsidian text-ivory text-xs uppercase tracking-editorial"
            >
              <User className="h-4 w-4" />
              Profile &amp; Addresses
            </Link>
            <Link
              href="/account/orders"
              className="flex items-center gap-3 px-4 py-3 bg-white border border-borderline text-obsidian hover:border-obsidian text-xs uppercase tracking-editorial transition-colors"
            >
              <Package className="h-4 w-4 text-taupe" />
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

          {/* Content */}
          <div className="lg:col-span-9 space-y-8">
            {/* Profile Form */}
            <section className="bg-white border border-borderline p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-obsidian pb-3 border-b border-borderline">
                Personal Information
              </h2>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="label-editorial">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm((f) => ({ ...f, name: e.target.value }))
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-editorial">Email Address</label>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="input-field bg-mist text-stone cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="max-w-sm">
                  <label className="label-editorial">Phone Number</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    className="input-field"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-primary"
                >
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </section>

            {/* Saved Addresses */}
            <section className="bg-white border border-borderline p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-borderline">
                <h2 className="font-serif text-2xl text-obsidian">
                  Saved Shipping Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="btn-secondary py-2 px-4"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {showAddForm ? "Cancel" : "Add Address"}
                </button>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="bg-ivory border border-borderline p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-editorial">Label</label>
                      <input
                        type="text"
                        required
                        value={addrForm.label}
                        onChange={(e) =>
                          setAddrForm((f) => ({ ...f, label: e.target.value }))
                        }
                        placeholder="Home, Office..."
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-editorial">Full Name</label>
                      <input
                        type="text"
                        required
                        value={addrForm.fullName}
                        onChange={(e) =>
                          setAddrForm((f) => ({ ...f, fullName: e.target.value }))
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-editorial">Phone</label>
                      <input
                        type="tel"
                        required
                        value={addrForm.phone}
                        onChange={(e) =>
                          setAddrForm((f) => ({ ...f, phone: e.target.value }))
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-editorial">Street Address</label>
                      <input
                        type="text"
                        required
                        value={addrForm.street}
                        onChange={(e) =>
                          setAddrForm((f) => ({ ...f, street: e.target.value }))
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-editorial">City</label>
                      <input
                        type="text"
                        required
                        value={addrForm.city}
                        onChange={(e) =>
                          setAddrForm((f) => ({ ...f, city: e.target.value }))
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-editorial">Postal Code</label>
                      <input
                        type="text"
                        required
                        value={addrForm.postalCode}
                        onChange={(e) =>
                          setAddrForm((f) => ({
                            ...f,
                            postalCode: e.target.value,
                          }))
                        }
                        className="input-field"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-charcoal cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addrForm.isDefault}
                      onChange={(e) =>
                        setAddrForm((f) => ({
                          ...f,
                          isDefault: e.target.checked,
                        }))
                      }
                      className="accent-obsidian"
                    />
                    Set as default shipping address
                  </label>
                  <button type="submit" className="btn-primary">
                    Save Address
                  </button>
                </form>
              )}

              {addresses.length === 0 ? (
                <div className="text-center py-8 text-sm text-stone">
                  <MapPin className="h-6 w-6 mx-auto mb-2 text-taupe" strokeWidth={1.5} />
                  No saved addresses yet. Add one for faster checkout.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="border border-borderline p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-1 text-xs text-stone">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium uppercase tracking-wider text-obsidian">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="bg-sand text-obsidian px-2 py-0.5 text-[10px] uppercase tracking-wider">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-obsidian pt-1">
                          {addr.fullName}
                        </p>
                        <p>{addr.street}</p>
                        <p>
                          {addr.city}, {addr.postalCode}
                        </p>
                        <p>{addr.country}</p>
                        <p>{addr.phone}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-stone hover:text-red-700 transition-colors self-start"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
