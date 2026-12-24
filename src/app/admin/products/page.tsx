"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, X, Upload } from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface ProductFormState {
  name: string;
  description: string;
  originalPrice: string;
  discountedPrice: string;
  imageUrl: string;
  sizes: string;
  colors: string;
  stock: string;
  categoryId: string;
  isTrending: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  description: "",
  originalPrice: "",
  discountedPrice: "",
  imageUrl: "",
  sizes: "S, M, L, XL",
  colors: "Obsidian Black, Stone Beige",
  stock: "20",
  categoryId: "",
  isTrending: false,
  isNewArrival: true,
  isFeatured: false,
};

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
      ]);
      if (pRes.ok) {
        const pData = await pRes.json();
        setProducts(pData.products ?? []);
      }
      if (cRes.ok) {
        const cData = await cRes.json();
        setCategories(cData.categories ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id ? String(categories[0].id) : "",
    });
    setModalOpen(true);
  };

  const openEditModal = (product: ProductDTO) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      originalPrice: String(product.originalPrice),
      discountedPrice:
        product.discountedPrice != null ? String(product.discountedPrice) : "",
      imageUrl: product.imageUrl,
      sizes: product.sizes.join(", "),
      colors: product.colors.join(", "),
      stock: String(product.stock),
      categoryId: String(product.categoryId),
      isTrending: product.isTrending,
      isNewArrival: product.isNewArrival,
      isFeatured: product.isFeatured,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Image upload failed.", "error");
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: data.url }));
      showToast("Product image uploaded.");
    } catch {
      showToast("Network error during upload.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        originalPrice: Number(form.originalPrice),
        discountedPrice: form.discountedPrice
          ? Number(form.discountedPrice)
          : null,
        imageUrl: form.imageUrl,
        sizes: form.sizes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        colors: form.colors
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
        stock: Number(form.stock),
        categoryId: Number(form.categoryId),
        isTrending: form.isTrending,
        isNewArrival: form.isNewArrival,
        isFeatured: form.isFeatured,
      };

      const url = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to save product.", "error");
        return;
      }

      showToast(editingId ? "Product updated." : "Product created.");
      setModalOpen(false);
      loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStock = async (productId: number, newStock: number) => {
    if (newStock < 0 || Number.isNaN(newStock)) return;
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: newStock }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
      );
      showToast("Stock updated.", "info");
    }
  };

  const handleDelete = async (product: ProductDTO) => {
    if (!confirm(`Delete "${product.name}" permanently?`)) return;
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showToast("Product deleted.", "info");
    } else {
      const data = await res.json();
      showToast(data.error || "Unable to delete product.", "error");
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">Catalog Management</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-obsidian">
            Products
          </h1>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      <div className="bg-white border border-borderline overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-mist text-[10px] uppercase tracking-editorial text-stone">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Flags</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone">
                    No products found. Click &ldquo;Add New Product&rdquo; to
                    create one.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-ivory/50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-14 w-11 bg-mist shrink-0 overflow-hidden">
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-obsidian truncate max-w-[220px]">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-stone truncate max-w-[220px]">
                            {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-stone">
                      {product.category.name}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-obsidian">
                        {formatPrice(
                          product.discountedPrice ?? product.originalPrice
                        )}
                      </p>
                      {product.discountedPrice && (
                        <p className="text-[11px] text-stone line-through">
                          {formatPrice(product.originalPrice)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <input
                        type="number"
                        min={0}
                        defaultValue={product.stock}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (val !== product.stock) {
                            handleQuickStock(product.id, val);
                          }
                        }}
                        className="w-20 border border-borderline bg-ivory px-2.5 py-1.5 text-xs text-obsidian focus:border-obsidian focus:outline-none"
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {product.isTrending && (
                          <span className="bg-sand text-obsidian text-[9px] uppercase tracking-wider px-2 py-0.5">
                            Trending
                          </span>
                        )}
                        {product.isNewArrival && (
                          <span className="bg-obsidian text-ivory text-[9px] uppercase tracking-wider px-2 py-0.5">
                            New
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="p-2 text-stone hover:text-obsidian transition-colors"
                        aria-label="Edit product"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="p-2 text-stone hover:text-red-700 transition-colors"
                        aria-label="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-obsidian/60 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative bg-white border border-borderline w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-borderline flex items-center justify-between">
              <h2 className="font-serif text-2xl text-obsidian">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-stone hover:text-obsidian"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="p-6 overflow-y-auto space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label-editorial">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="label-editorial">Category *</label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, categoryId: e.target.value }))
                    }
                    className="input-field"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-editorial">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, stock: e.target.value }))
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="label-editorial">Original Price ($) *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0.01"
                    value={form.originalPrice}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, originalPrice: e.target.value }))
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="label-editorial">
                    Discounted Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.discountedPrice}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        discountedPrice: e.target.value,
                      }))
                    }
                    placeholder="Optional sale price"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-editorial">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="input-field resize-none"
                />
              </div>

              {/* Image URL + File Upload */}
              <div className="space-y-3">
                <label className="label-editorial">Product Image *</label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    required
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, imageUrl: e.target.value }))
                    }
                    placeholder="/images/product.jpg or upload a file"
                    className="input-field flex-1"
                  />
                  <label className="btn-secondary py-2.5 px-5 cursor-pointer whitespace-nowrap">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload File"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                </div>
                {form.imageUrl && (
                  <div className="relative h-28 w-24 bg-mist border border-borderline overflow-hidden">
                    <Image
                      src={form.imageUrl}
                      alt="Preview"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-editorial">
                    Sizes (comma-separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.sizes}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, sizes: e.target.value }))
                    }
                    placeholder="S, M, L, XL"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-editorial">
                    Colors (comma-separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.colors}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, colors: e.target.value }))
                    }
                    placeholder="Black, Beige, Ivory"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 text-xs text-charcoal cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isTrending}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isTrending: e.target.checked }))
                    }
                    className="accent-obsidian"
                  />
                  Trending Product
                </label>
                <label className="flex items-center gap-2 text-xs text-charcoal cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isNewArrival: e.target.checked }))
                    }
                    className="accent-obsidian"
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2 text-xs text-charcoal cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isFeatured: e.target.checked }))
                    }
                    className="accent-obsidian"
                  />
                  Featured
                </label>
              </div>

              <div className="pt-4 border-t border-borderline flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary py-2.5 px-6"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary py-2.5 px-6"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Product"
                    : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
