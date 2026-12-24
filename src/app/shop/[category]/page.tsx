import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllCategories, queryProducts } from "@/lib/products";
import { ProductCatalogClient } from "@/components/shop/ProductCatalogClient";

export const dynamic = "force-dynamic";

const COLLECTION_META: Record<
  string,
  { title: string; eyebrow: string; description: string }
> = {
  men: {
    title: "Men's Collection",
    eyebrow: "Refined Menswear",
    description:
      "Architectural essentials, heavyweight organic cottons, tailored poplin shirts, and clean indigo denim.",
  },
  women: {
    title: "Women's Collection",
    eyebrow: "Modern Womenswear",
    description:
      "Fluid satin silhouettes, breathable linen tops, contemporary embroidered kurtis, and vintage high-waisted denim.",
  },
  watches: {
    title: "Watches Collection",
    eyebrow: "Minimalist Horology",
    description:
      "Precision brushed stainless steel and champagne-gold timepieces designed for quiet elegance.",
  },
  "new-arrivals": {
    title: "New Arrivals",
    eyebrow: "Latest Releases",
    description:
      "Discover the newest seasonal additions across menswear, womenswear, and luxury watches.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const meta = COLLECTION_META[category];
  if (!meta) return { title: "Collection" };
  return { title: meta.title, description: meta.description };
}

export default async function CategoryShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const { category } = await params;
  const sp = await searchParams;

  let categories: Awaited<ReturnType<typeof getAllCategories>> = [];
  let products: Awaited<ReturnType<typeof queryProducts>> = [];

  try {
    categories = await getAllCategories();
    const knownMeta = COLLECTION_META[category];
    const matchingCategory = categories.find((c) => c.slug === category);

    if (!knownMeta && !matchingCategory) {
      notFound();
    }

    products = await queryProducts({
      category: category === "new-arrivals" ? undefined : category,
      isNewArrival: category === "new-arrivals" ? true : undefined,
    });
  } catch {
    if (!COLLECTION_META[category]) {
      notFound();
    }
  }

  const meta = COLLECTION_META[category] ?? {
    title:
      categories.find((c) => c.slug === category)?.name ?? "Collection",
    eyebrow: "Atelier Noir",
    description:
      categories.find((c) => c.slug === category)?.description ??
      "Explore curated seasonal pieces.",
  };

  return (
    <div className="bg-ivory flex-1">
      <section className="bg-sand/30 border-b border-borderline py-14 lg:py-16">
        <div className="section-container text-center max-w-2xl mx-auto">
          <p className="eyebrow mb-2">{meta.eyebrow}</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-obsidian">
            {meta.title}
          </h1>
          <p className="text-sm text-stone mt-3 leading-relaxed">
            {meta.description}
          </p>
        </div>
      </section>

      <ProductCatalogClient
        initialProducts={products}
        categories={categories}
        activeCategory={category}
        initialSearch={sp.q ?? ""}
        initialSort={sp.sort ?? "newest"}
      />
    </div>
  );
}
