"use client";

import React, { useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SlidersHorizontal, X, Search } from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/lib/types";
import { ProductCard } from "@/components/product/ProductCard";
import { cn, getColorHex } from "@/lib/utils";

interface ProductCatalogClientProps {
  initialProducts: ProductDTO[];
  categories: CategoryDTO[];
  activeCategory: string;
  initialSearch?: string;
  initialSort?: string;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "popular", label: "Most Popular" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export function ProductCatalogClient({
  initialProducts,
  categories,
  activeCategory,
  initialSearch = "",
  initialSort = "newest",
}: ProductCatalogClientProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSort);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(400);
  const [inStockOnly, setInStockOnly] = useState(false);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [initialProducts]);

  const availableColors = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => p.colors.forEach((c) => set.add(c)));
    return Array.from(set);
  }, [initialProducts]);

  const priceCeiling = useMemo(() => {
    const max = initialProducts.reduce(
      (acc, p) => Math.max(acc, p.originalPrice, p.discountedPrice ?? 0),
      350
    );
    return Math.ceil(max / 50) * 50;
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.name.toLowerCase().includes(q)
      );
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    list = list.filter((p) => (p.discountedPrice ?? p.originalPrice) <= maxPrice);

    if (selectedSizes.length > 0) {
      list = list.filter((p) =>
        p.sizes.some((s) => selectedSizes.includes(s))
      );
    }

    if (selectedColors.length > 0) {
      list = list.filter((p) =>
        p.colors.some((c) => selectedColors.includes(c))
      );
    }

    if (sortBy === "price_asc") {
      list.sort(
        (a, b) =>
          (a.discountedPrice ?? a.originalPrice) -
          (b.discountedPrice ?? b.originalPrice)
      );
    } else if (sortBy === "price_desc") {
      list.sort(
        (a, b) =>
          (b.discountedPrice ?? b.originalPrice) -
          (a.discountedPrice ?? a.originalPrice)
      );
    } else if (sortBy === "popular") {
      list.sort(
        (a, b) =>
          Number(b.isTrending) - Number(a.isTrending) ||
          b.rating - a.rating ||
          b.reviewCount - a.reviewCount
      );
    } else {
      list.sort(
        (a, b) =>
          Number(b.isNewArrival) - Number(a.isNewArrival) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return list;
  }, [initialProducts, searchQuery, inStockOnly, maxPrice, selectedSizes, selectedColors, sortBy]);

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleColor = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedSizes([]);
    setSelectedColors([]);
    setMaxPrice(priceCeiling);
    setInStockOnly(false);
    setSortBy("newest");
    if (pathname !== "/shop" && activeCategory !== "all") {
      return;
    }
    router.replace("/shop", { scroll: false });
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    inStockOnly ||
    maxPrice < priceCeiling;

  const filterPanel = (
    <div className="space-y-8">
      {/* Search inside catalog */}
      <div>
        <label className="label-editorial">Search</label>
        <div className="flex items-center border border-borderline bg-white px-3">
          <Search className="h-4 w-4 text-stone shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by keyword..."
            className="w-full py-2.5 px-2 text-sm bg-transparent focus:outline-none"
          />
        </div>
      </div>

      {/* Category navigation */}
      <div>
        <h3 className="label-editorial">Category</h3>
        <ul className="space-y-2">
          {[
            { slug: "all", name: "All Products", href: "/shop" },
            ...categories.map((c) => ({
              slug: c.slug,
              name: c.name,
              href: `/shop/${c.slug}`,
            })),
            { slug: "new-arrivals", name: "New Arrivals", href: "/shop/new-arrivals" },
          ].map((item) => (
            <li key={item.slug}>
              <button
                type="button"
                onClick={() => {
                  setMobileFiltersOpen(false);
                  router.push(item.href);
                }}
                className={cn(
                  "text-sm transition-colors flex items-center justify-between w-full py-1",
                  activeCategory === item.slug
                    ? "text-obsidian font-medium underline underline-offset-4"
                    : "text-stone hover:text-obsidian"
                )}
              >
                <span>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="label-editorial mb-0">Max Price</h3>
          <span className="text-xs font-medium text-obsidian">${maxPrice}</span>
        </div>
        <input
          type="range"
          min={40}
          max={priceCeiling}
          step={10}
          value={Math.min(maxPrice, priceCeiling)}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-obsidian cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-stone mt-1">
          <span>$40</span>
          <span>${priceCeiling}</span>
        </div>
      </div>

      {/* Size filter */}
      {availableSizes.length > 0 && (
        <div>
          <h3 className="label-editorial">Size</h3>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const active = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  className={cn(
                    "min-w-[44px] px-3 py-1.5 text-xs border transition-colors",
                    active
                      ? "bg-obsidian text-ivory border-obsidian"
                      : "bg-white text-obsidian border-borderline hover:border-obsidian"
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Color filter */}
      {availableColors.length > 0 && (
        <div>
          <h3 className="label-editorial">Color</h3>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {availableColors.map((color) => {
              const active = selectedColors.includes(color);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => toggleColor(color)}
                  className={cn(
                    "w-full flex items-center gap-2.5 text-left text-xs py-1 transition-colors",
                    active ? "text-obsidian font-medium" : "text-stone hover:text-obsidian"
                  )}
                >
                  <span
                    className={cn(
                      "h-4 w-4 rounded-full border shrink-0",
                      active ? "ring-2 ring-obsidian ring-offset-1 border-obsidian" : "border-borderline"
                    )}
                    style={{ backgroundColor: getColorHex(color) }}
                  />
                  <span>{color}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Availability */}
      <div>
        <h3 className="label-editorial">Availability</h3>
        <label className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer select-none">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-obsidian"
          />
          In stock only
        </label>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs uppercase tracking-editorial text-stone hover:text-obsidian underline underline-offset-4"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="section-container py-10 lg:py-14">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-borderline">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 border border-borderline bg-white px-4 py-2 text-xs uppercase tracking-editorial text-obsidian"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
          <p className="text-xs uppercase tracking-editorial text-stone">
            Showing <span className="text-obsidian font-medium">{filteredProducts.length}</span>{" "}
            {filteredProducts.length === 1 ? "piece" : "pieces"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="sort-select"
            className="text-[11px] uppercase tracking-editorial text-stone hidden sm:inline"
          >
            Sort By
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-borderline bg-white px-3.5 py-2 text-xs text-obsidian focus:border-obsidian focus:outline-none cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 pr-4">
          {filterPanel}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="border border-dashed border-borderline bg-white py-20 px-6 text-center">
              <h3 className="font-serif text-2xl text-obsidian mb-2">
                No pieces match your selection
              </h3>
              <p className="text-sm text-stone max-w-sm mx-auto mb-6">
                Try adjusting your filters, expanding the price range, or
                browsing all collections.
              </p>
              <button type="button" onClick={resetFilters} className="btn-secondary">
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-11">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-obsidian/50 backdrop-blur-[2px]"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-[320px] max-w-[85vw] bg-ivory h-full flex flex-col shadow-2xl animate-slide-in-left">
            <div className="px-6 py-5 border-b border-borderline flex items-center justify-between">
              <h2 className="font-serif text-xl text-obsidian">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-obsidian"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{filterPanel}</div>
            <div className="p-5 border-t border-borderline bg-white">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary w-full"
              >
                View {filteredProducts.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
