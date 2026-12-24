import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { recalculateProductRating } from "@/lib/products";
import { reviewSchema } from "@/lib/validation";
import { handleApiError } from "@/lib/api-error";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const body = await request.json();
    const data = reviewSchema.parse(body);

    const product = await prisma.product.findUnique({
      where: { id: data.productId },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    // Check if logged-in customer has purchased this item for verified badge
    let verified = false;
    if (session) {
      const priorPurchase = await prisma.orderItem.findFirst({
        where: {
          productId: data.productId,
          order: { userId: session.userId },
        },
        select: { id: true },
      });
      verified = Boolean(priorPurchase);
    }

    const review = await prisma.review.create({
      data: {
        productId: data.productId,
        userId: session?.userId ?? null,
        authorName: data.authorName,
        rating: data.rating,
        comment: data.comment,
        verified,
      },
    });

    await recalculateProductRating(data.productId);

    return NextResponse.json(
      {
        review: {
          id: review.id,
          productId: review.productId,
          authorName: review.authorName,
          rating: review.rating,
          comment: review.comment,
          verified: review.verified,
          createdAt: review.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Unable to submit review.");
  }
}
