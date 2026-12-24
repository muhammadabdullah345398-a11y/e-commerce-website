import type { Metadata } from "next";
import { getAllCategories, queryProducts } from "@/lib/products";
import { ProductCatalogClient } from "@/components/shop/ProductCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Products",
  description:
    "Browse the complete Atelier Noir collection across men's clothing, women's clothing, and minimalist luxury watches.",
};

export default async function ShopAllPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  let products: Awaited<ReturnType<typeof queryProducts>> = [];
  let categories: Awaited<ReturnType<typeof getAllCategories>> = [];

  try {
    [products, categories] = await Promise.all([
      queryProducts({}),
      getAllCategories(),
    ]);
  } catch {
    // Graceful empty state if DB isn't migrated yet
  }

  return (
    <div className="bg-ivory flex-1">
      <section className="bg-sand/30 border-b border-borderline py-14 lg:py-16">
        <div className="section-container text-center max-w-2xl mx-auto">
          <p className="eyebrow mb-2">Atelier Noir Archive</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-obsidian">
            All Collections
          </h1>
          <p className="text-sm text-stone mt-3 leading-relaxed">
            Explore our complete edit of tailored menswear, refined womenswear,
            and minimalist timepieces crafted in enduring neutral tones.
          </p>
        </div>
      </section>

      <ProductCatalogClient
        initialProducts={products}
        categories={categories}
        activeCategory="all"
        initialSearch={sp.q ?? ""}
        initialSort={sp.sort ?? "newest"}
      />
    </div>
  );
}
