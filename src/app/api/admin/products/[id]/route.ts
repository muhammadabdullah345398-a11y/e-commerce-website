import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeProduct } from "@/lib/products";
import { productSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { handleApiError } from "@/lib/api-error";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const body = await request.json();

    // Support quick stock-only update
    if (
      Object.keys(body).length === 1 &&
      typeof body.stock === "number" &&
      body.stock >= 0
    ) {
      const updated = await prisma.product.update({
        where: { id },
        data: { stock: Math.floor(body.stock) },
        include: { category: true },
      });
      return NextResponse.json({ product: serializeProduct(updated) });
    }

    const data = productSchema.partial().parse(body);

    const updateData: Record<string, unknown> = { ...data };
    if (data.slug) {
      updateData.slug = slugify(data.slug);
    }
    if (data.imageUrl && (!data.gallery || data.gallery.length === 0)) {
      updateData.gallery = [data.imageUrl];
    }

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (error) {
    return handleApiError(error, "Unable to update product.");
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Unable to delete product.");
  }
}
