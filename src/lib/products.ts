import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import type { CategoryDTO, ProductDTO, ReviewDTO } from "./types";

function toStringArray(value: Prisma.JsonValue | null | undefined): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export function serializeProduct(
  p: Prisma.ProductGetPayload<{ include: { category: true } }>
): ProductDTO {
  const gallery = toStringArray(p.gallery);
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    originalPrice: Number(p.originalPrice),
    discountedPrice: p.discountedPrice != null ? Number(p.discountedPrice) : null,
    imageUrl: p.imageUrl,
    gallery: gallery.length > 0 ? gallery : [p.imageUrl],
    sizes: toStringArray(p.sizes),
    colors: toStringArray(p.colors),
    stock: p.stock,
    rating: Number(p.rating),
    reviewCount: p.reviewCount,
    isTrending: p.isTrending,
    isNewArrival: p.isNewArrival,
    isFeatured: p.isFeatured,
    categoryId: p.categoryId,
    category: {
      id: p.category.id,
      name: p.category.name,
      slug: p.category.slug,
    },
    createdAt: p.createdAt.toISOString(),
  };
}

export interface ProductQueryParams {
  category?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  inStock?: boolean;
  isTrending?: boolean;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
  limit?: number;
}

export async function queryProducts(params: ProductQueryParams = {}): Promise<ProductDTO[]> {
  const where: Prisma.ProductWhereInput = {};

  if (params.category && params.category !== "all") {
    if (params.category === "new-arrivals") {
      where.isNewArrival = true;
    } else {
      where.category = { slug: params.category };
    }
  }

  if (params.isTrending) where.isTrending = true;
  if (params.isNewArrival) where.isNewArrival = true;
  if (params.isFeatured) where.isFeatured = true;
  if (params.inStock) where.stock = { gt: 0 };

  if (params.q && params.q.trim()) {
    const search = params.q.trim();
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { category: { name: { contains: search } } },
    ];
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ createdAt: "desc" }];
  if (params.sort === "price_asc") {
    orderBy = [{ discountedPrice: "asc" }, { originalPrice: "asc" }];
  } else if (params.sort === "price_desc") {
    orderBy = [{ discountedPrice: "desc" }, { originalPrice: "desc" }];
  } else if (params.sort === "popular") {
    orderBy = [{ isTrending: "desc" }, { rating: "desc" }, { reviewCount: "desc" }];
  } else {
    orderBy = [{ isNewArrival: "desc" }, { createdAt: "desc" }];
  }

  const rows = await prisma.product.findMany({
    where,
    include: { category: true },
    orderBy,
    take: params.limit,
  });

  let serialized = rows.map(serializeProduct);

  // Accurate effective-price, size, and color filtering
  if (typeof params.minPrice === "number" && !Number.isNaN(params.minPrice)) {
    serialized = serialized.filter(
      (p) => (p.discountedPrice ?? p.originalPrice) >= params.minPrice!
    );
  }
  if (typeof params.maxPrice === "number" && !Number.isNaN(params.maxPrice)) {
    serialized = serialized.filter(
      (p) => (p.discountedPrice ?? p.originalPrice) <= params.maxPrice!
    );
  }
  if (params.size && params.size.trim()) {
    const s = params.size.trim().toLowerCase();
    serialized = serialized.filter((p) =>
      p.sizes.some((sz) => sz.toLowerCase() === s)
    );
  }
  if (params.color && params.color.trim()) {
    const c = params.color.trim().toLowerCase();
    serialized = serialized.filter((p) =>
      p.colors.some((cl) => cl.toLowerCase().includes(c))
    );
  }

  // Re-sort by effective price accurately (discountedPrice ?? originalPrice)
  if (params.sort === "price_asc") {
    serialized.sort(
      (a, b) =>
        (a.discountedPrice ?? a.originalPrice) -
        (b.discountedPrice ?? b.originalPrice)
    );
  } else if (params.sort === "price_desc") {
    serialized.sort(
      (a, b) =>
        (b.discountedPrice ?? b.originalPrice) -
        (a.discountedPrice ?? a.originalPrice)
    );
  }

  return serialized;
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const row = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });
  return row ? serializeProduct(row) : null;
}

export async function getRelatedProducts(
  productId: number,
  categoryId: number,
  limit = 4
): Promise<ProductDTO[]> {
  const sameCategory = await prisma.product.findMany({
    where: { categoryId, id: { not: productId } },
    include: { category: true },
    orderBy: [{ isTrending: "desc" }, { rating: "desc" }],
    take: limit,
  });

  if (sameCategory.length >= limit) {
    return sameCategory.map(serializeProduct);
  }

  const others = await prisma.product.findMany({
    where: {
      id: { notIn: [productId, ...sameCategory.map((p) => p.id)] },
    },
    include: { category: true },
    orderBy: [{ isTrending: "desc" }, { rating: "desc" }],
    take: limit - sameCategory.length,
  });

  return [...sameCategory, ...others].map(serializeProduct);
}

export async function getAllCategories(): Promise<CategoryDTO[]> {
  const rows = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { id: "asc" },
  });

  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    productCount: c._count.products,
  }));
}

export async function getFeaturedReviews(limit = 6): Promise<ReviewDTO[]> {
  const rows = await prisma.review.findMany({
    where: { rating: { gte: 4 } },
    include: {
      product: {
        select: { name: true, slug: true, imageUrl: true },
      },
    },
    orderBy: [{ verified: "desc" }, { rating: "desc" }, { createdAt: "desc" }],
    take: limit,
  });

  return rows.map((r) => ({
    id: r.id,
    productId: r.productId,
    authorName: r.authorName,
    rating: r.rating,
    comment: r.comment,
    verified: r.verified,
    createdAt: r.createdAt.toISOString(),
    product: r.product,
  }));
}

export async function recalculateProductRating(productId: number) {
  const agg = await prisma.review.aggregate({
    where: { productId },
    _avg: { rating: true },
    _count: { id: true },
  });

  await prisma.product.update({
    where: { id: productId },
    data: {
      rating: agg._avg.rating ? Number(agg._avg.rating.toFixed(1)) : 0,
      reviewCount: agg._count.id,
    },
  });
}
