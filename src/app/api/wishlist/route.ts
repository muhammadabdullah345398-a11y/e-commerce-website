import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    const session = await requireAuth();
    const items = await prisma.wishlistItem.findMany({
      where: { userId: session.userId },
      select: { productId: true },
    });
    return NextResponse.json({ productIds: items.map((i) => i.productId) });
  } catch (error) {
    return handleApiError(error, "Unable to fetch wishlist.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const productId = Number(body.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: session.userId,
          productId,
        },
      },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return NextResponse.json({ wishlisted: false });
    }

    await prisma.wishlistItem.create({
      data: {
        userId: session.userId,
        productId,
      },
    });
    return NextResponse.json({ wishlisted: true });
  } catch (error) {
    return handleApiError(error, "Unable to update wishlist.");
  }
}
