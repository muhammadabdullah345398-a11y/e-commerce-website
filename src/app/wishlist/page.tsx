"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { ProductCard } from "@/components/product/ProductCard";

export default function WishlistPage() {
  const { productIds } = useWishlist();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (productIds.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        if (res.ok && active) {
          const data = await res.json();
          const all: ProductDTO[] = data.products ?? [];
          setProducts(all.filter((p) => productIds.includes(p.id)));
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [productIds]);

  return (
    <div className="bg-ivory flex-1 py-12 lg:py-16">
      <div className="section-container">
        <div className="mb-10 pb-6 border-b border-borderline">
          <p className="eyebrow mb-2">Saved Curation</p>
          <h1 className="font-serif text-4xl font-normal text-obsidian">
            My Wishlist
          </h1>
          <p className="text-sm text-stone mt-2">
            {productIds.length} saved {productIds.length === 1 ? "piece" : "pieces"}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="space-y-3 animate-pulse">
                <div className="aspect-[3/4] bg-sand/50" />
                <div className="h-4 bg-sand/50 w-2/3" />
                <div className="h-4 bg-sand/50 w-1/3" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white border border-borderline py-24 px-6 text-center max-w-xl mx-auto">
            <div className="h-16 w-16 mx-auto rounded-full bg-sand/50 flex items-center justify-center mb-5">
              <Heart className="h-7 w-7 text-stone" strokeWidth={1.5} />
            </div>
            <h2 className="font-serif text-2xl text-obsidian mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-sm text-stone mb-8">
              Save your favorite pieces while browsing to revisit or add them
              to your bag anytime.
            </p>
            <Link href="/shop" className="btn-primary">
              Explore Collections
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
