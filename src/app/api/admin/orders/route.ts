import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { orderStatusSchema } from "@/lib/validation";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    await requireAdmin();
    const orders = await prisma.order.findMany({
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

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const orderId = Number(body.orderId);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
    }

    const { status } = orderStatusSchema.parse({ status: body.status });

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: { items: true },
    });

    return NextResponse.json({
      order: {
        ...updated,
        subtotal: Number(updated.subtotal),
        shippingFee: Number(updated.shippingFee),
        totalAmount: Number(updated.totalAmount),
        createdAt: updated.createdAt.toISOString(),
        items: updated.items.map((i) => ({
          ...i,
          unitPrice: Number(i.unitPrice),
        })),
      },
    });
  } catch (error) {
    return handleApiError(error, "Unable to update order status.");
  }
}
