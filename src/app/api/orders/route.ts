import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAuth } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validation";
import { calculateShipping, generateOrderNumber } from "@/lib/utils";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    const session = await requireAuth();
    const orders = await prisma.order.findMany({
      where: { userId: session.userId },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        subtotal: Number(o.subtotal),
        shippingFee: Number(o.shippingFee),
        totalAmount: Number(o.totalAmount),
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
        items: o.items.map((item) => ({
          ...item,
          unitPrice: Number(item.unitPrice),
        })),
      })),
    });
  } catch (error) {
    return handleApiError(error, "Unable to fetch orders.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const body = await request.json();
    const data = checkoutSchema.parse(body);

    const createdOrder = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const lineItems: {
        productId: number;
        productName: string;
        productImage: string;
        unitPrice: number;
        quantity: number;
        selectedSize: string | null;
        selectedColor: string | null;
      }[] = [];

      for (const reqItem of data.items) {
        const product = await tx.product.findUnique({
          where: { id: reqItem.productId },
        });
        if (!product) {
          throw new Error(`PRODUCT_NOT_FOUND:${reqItem.productId}`);
        }
        if (product.stock < reqItem.quantity) {
          throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
        }

        // Compute authoritative price on server (never trust client price)
        const unitPrice = Number(product.discountedPrice ?? product.originalPrice);
        subtotal += unitPrice * reqItem.quantity;

        lineItems.push({
          productId: product.id,
          productName: product.name,
          productImage: product.imageUrl,
          unitPrice,
          quantity: reqItem.quantity,
          selectedSize: reqItem.selectedSize ?? null,
          selectedColor: reqItem.selectedColor ?? null,
        });

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: reqItem.quantity } },
        });
      }

      const shippingFee = calculateShipping(subtotal);
      const totalAmount = subtotal + shippingFee;

      const order = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: session?.userId ?? null,
          fullName: data.fullName,
          email: data.email.toLowerCase(),
          phone: data.phone,
          address: data.address,
          city: data.city,
          postalCode: data.postalCode,
          paymentMethod: data.paymentMethod,
          status: "PENDING",
          subtotal,
          shippingFee,
          totalAmount,
          notes: data.notes || null,
          items: {
            create: lineItems,
          },
        },
        include: { items: true },
      });

      if (session) {
        await tx.cartItem.deleteMany({ where: { userId: session.userId } });
      }

      return order;
    });

    return NextResponse.json(
      {
        order: {
          ...createdOrder,
          subtotal: Number(createdOrder.subtotal),
          shippingFee: Number(createdOrder.shippingFee),
          totalAmount: Number(createdOrder.totalAmount),
          createdAt: createdOrder.createdAt.toISOString(),
          items: createdOrder.items.map((item) => ({
            ...item,
            unitPrice: Number(item.unitPrice),
          })),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        const name = error.message.replace("INSUFFICIENT_STOCK:", "");
        return NextResponse.json(
          { error: `Insufficient stock available for "${name}".` },
          { status: 400 }
        );
      }
      if (error.message.startsWith("PRODUCT_NOT_FOUND:")) {
        return NextResponse.json(
          { error: "One or more items in your cart are no longer available." },
          { status: 404 }
        );
      }
    }
    return handleApiError(error, "Unable to place order.");
  }
}
