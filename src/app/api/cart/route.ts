import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

async function loadUserCart(userId: number) {
  const rows = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        include: { category: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return rows.map((row) => ({
    productId: row.productId,
    slug: row.product.slug,
    name: row.product.name,
    imageUrl: row.product.imageUrl,
    unitPrice: Number(row.product.discountedPrice ?? row.product.originalPrice),
    originalPrice: Number(row.product.originalPrice),
    selectedSize: row.selectedSize,
    selectedColor: row.selectedColor,
    quantity: row.quantity,
    stock: row.product.stock,
    categoryName: row.product.category.name,
  }));
}

export async function GET() {
  try {
    const session = await requireAuth();
    const items = await loadUserCart(session.userId);
    return NextResponse.json({ items });
  } catch (error) {
    return handleApiError(error, "Unable to load cart.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { action } = body;

    if (action === "sync" && Array.isArray(body.items)) {
      for (const item of body.items) {
        if (!item?.productId || !Number.isInteger(item.productId)) continue;
        const size = String(item.selectedSize || "One Size").slice(0, 40);
        const color = String(item.selectedColor || "Default").slice(0, 60);
        const qty = Math.max(1, Math.min(50, Number(item.quantity) || 1));

        const exists = await prisma.product.findUnique({
          where: { id: item.productId },
          select: { id: true },
        });
        if (!exists) continue;

        await prisma.cartItem.upsert({
          where: {
            userId_productId_selectedSize_selectedColor: {
              userId: session.userId,
              productId: item.productId,
              selectedSize: size,
              selectedColor: color,
            },
          },
          update: { quantity: qty },
          create: {
            userId: session.userId,
            productId: item.productId,
            selectedSize: size,
            selectedColor: color,
            quantity: qty,
          },
        });
      }
      const items = await loadUserCart(session.userId);
      return NextResponse.json({ items });
    }

    if (action === "add") {
      const productId = Number(body.productId);
      const size = String(body.selectedSize || "One Size").slice(0, 40);
      const color = String(body.selectedColor || "Default").slice(0, 60);
      const qty = Math.max(1, Math.min(50, Number(body.quantity) || 1));

      await prisma.cartItem.upsert({
        where: {
          userId_productId_selectedSize_selectedColor: {
            userId: session.userId,
            productId,
            selectedSize: size,
            selectedColor: color,
          },
        },
        update: { quantity: { increment: qty } },
        create: {
          userId: session.userId,
          productId,
          selectedSize: size,
          selectedColor: color,
          quantity: qty,
        },
      });
      return NextResponse.json({ success: true });
    }

    if (action === "update") {
      const productId = Number(body.productId);
      const size = String(body.selectedSize || "One Size").slice(0, 40);
      const color = String(body.selectedColor || "Default").slice(0, 60);
      const qty = Math.max(1, Math.min(50, Number(body.quantity) || 1));

      await prisma.cartItem.updateMany({
        where: {
          userId: session.userId,
          productId,
          selectedSize: size,
          selectedColor: color,
        },
        data: { quantity: qty },
      });
      return NextResponse.json({ success: true });
    }

    if (action === "remove") {
      const productId = Number(body.productId);
      const size = String(body.selectedSize || "One Size").slice(0, 40);
      const color = String(body.selectedColor || "Default").slice(0, 60);

      await prisma.cartItem.deleteMany({
        where: {
          userId: session.userId,
          productId,
          selectedSize: size,
          selectedColor: color,
        },
      });
      return NextResponse.json({ success: true });
    }

    if (action === "clear") {
      await prisma.cartItem.deleteMany({
        where: { userId: session.userId },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid cart action." }, { status: 400 });
  } catch (error) {
    return handleApiError(error, "Unable to update cart.");
  }
}
