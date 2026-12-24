import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getAllCategories } from "@/lib/products";
import { categorySchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    await requireAdmin();
    const categories = await getAllCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    return handleApiError(error, "Unable to fetch categories.");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const data = categorySchema.parse(body);

    const slug = data.slug ? slugify(data.slug) : slugify(data.name);

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description || null,
        imageUrl: data.imageUrl || null,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Unable to create category.");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin();
    const id = Number(request.nextUrl.searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
    }

    const linkedProducts = await prisma.product.count({
      where: { categoryId: id },
    });
    if (linkedProducts > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete this category because ${linkedProducts} product(s) are assigned to it.`,
        },
        { status: 400 }
      );
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Unable to delete category.");
  }
}
