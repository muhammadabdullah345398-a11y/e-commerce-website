import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeProduct } from "@/lib/products";
import { productSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ products: rows.map(serializeProduct) });
  } catch (error) {
    return handleApiError(error, "Unable to load products.");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const data = productSchema.parse(body);

    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.name);
    const existingSlug = await prisma.product.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    if (
      data.discountedPrice != null &&
      data.discountedPrice >= data.originalPrice
    ) {
      return NextResponse.json(
        { error: "Discounted price must be lower than the original price." },
        { status: 400 }
      );
    }

    const created = await prisma.product.create({
      data: {
        name: data.name,
        slug: finalSlug,
        description: data.description,
        originalPrice: data.originalPrice,
        discountedPrice: data.discountedPrice,
        imageUrl: data.imageUrl,
        gallery:
          data.gallery && data.gallery.length > 0
            ? data.gallery
            : [data.imageUrl],
        sizes: data.sizes,
        colors: data.colors,
        stock: data.stock,
        isTrending: data.isTrending,
        isNewArrival: data.isNewArrival,
        isFeatured: data.isFeatured,
        categoryId: data.categoryId,
      },
      include: { category: true },
    });

    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Unable to create product.");
  }
}
