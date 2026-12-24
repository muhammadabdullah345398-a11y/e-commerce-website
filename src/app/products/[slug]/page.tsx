import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductCard } from "@/components/product/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await getProductBySlug(slug);
    if (!product) return { title: "Product Not Found" };
    return {
      title: product.name,
      description: product.description.slice(0, 155),
      openGraph: {
        title: `${product.name} | ATELIER NOIR`,
        description: product.description.slice(0, 155),
        images: [{ url: product.imageUrl }],
      },
    };
  } catch {
    return { title: "Product Details" };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) {
    notFound();
  }

  const [relatedProducts, rawReviews] = await Promise.all([
    getRelatedProducts(product.id, product.categoryId, 4),
    prisma.review.findMany({
      where: { productId: product.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const reviews = rawReviews.map((r) => ({
    id: r.id,
    productId: r.productId,
    authorName: r.authorName,
    rating: r.rating,
    comment: r.comment,
    verified: r.verified,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <div className="bg-ivory flex-1">
      {/* Breadcrumb */}
      <div className="border-b border-borderline bg-white">
        <div className="section-container py-4 flex items-center gap-2 text-xs text-stone overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-obsidian transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <Link
            href={`/shop/${product.category.slug}`}
            className="hover:text-obsidian transition-colors"
          >
            {product.category.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="text-obsidian font-medium truncate">
            {product.name}
          </span>
        </div>
      </div>

      <div className="section-container py-12 lg:py-16 space-y-24">
        <ProductDetailClient product={product} initialReviews={reviews} />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="pt-16 border-t border-borderline">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <p className="eyebrow mb-2">Curated Pairings</p>
                <h2 className="font-serif text-3xl font-normal text-obsidian">
                  You May Also Like
                </h2>
              </div>
              <Link
                href={`/shop/${product.category.slug}`}
                className="text-xs uppercase tracking-editorial text-obsidian hover:text-taupe transition-colors"
              >
                View More
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
