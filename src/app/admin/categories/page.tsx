"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { CategoryDTO } from "@/lib/types";
import { useToast } from "@/components/providers/ToastProvider";

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", description: "", imageUrl: "" });
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/categories", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to create category.", "error");
        return;
      }
      setForm({ name: "", description: "", imageUrl: "" });
      showToast("Category created.");
      loadCategories();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: CategoryDTO) => {
    if (!confirm(`Delete category "${cat.name}"?`)) return;
    const res = await fetch(`/api/admin/categories?id=${cat.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Unable to delete category.", "error");
      return;
    }
    showToast("Category deleted.", "info");
    loadCategories();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-1">Catalog Taxonomy</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-obsidian">
          Categories
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-4 bg-white border border-borderline p-6 space-y-4 h-fit"
        >
          <h2 className="font-serif text-xl text-obsidian pb-3 border-b border-borderline">
            Add Category
          </h2>
          <div>
            <label className="label-editorial">Category Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Accessories"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-editorial">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="input-field resize-none"
            />
          </div>
          <div>
            <label className="label-editorial">Cover Image Path</label>
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, imageUrl: e.target.value }))
              }
              placeholder="/images/..."
              className="input-field"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            <Plus className="h-4 w-4" />
            {saving ? "Adding..." : "Add Category"}
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-borderline overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-mist text-[10px] uppercase tracking-editorial text-stone">
              <tr>
                <th className="px-6 py-3.5">Name</th>
                <th className="px-6 py-3.5">Slug</th>
                <th className="px-6 py-3.5">Products</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-stone">
                    Loading categories...
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-ivory/50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-obsidian">{cat.name}</p>
                      {cat.description && (
                        <p className="text-[11px] text-stone truncate max-w-xs mt-0.5">
                          {cat.description}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-stone">
                      /{cat.slug}
                    </td>
                    <td className="px-6 py-4 text-obsidian">
                      {cat.productCount ?? 0}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
                        className="p-2 text-stone hover:text-red-700 transition-colors"
                        aria-label={`Delete ${cat.name}`}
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
    </div>
  );
}
