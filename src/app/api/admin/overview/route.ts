import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    await requireAdmin();

    const [salesAgg, totalOrders, totalCustomers, totalProducts, lowStockProducts, recentOrders] =
      await Promise.all([
        prisma.order.aggregate({
          where: { status: { not: "CANCELLED" } },
          _sum: { totalAmount: true },
        }),
        prisma.order.count(),
        prisma.user.count({ where: { role: "CUSTOMER" } }),
        prisma.product.count(),
        prisma.product.findMany({
          where: { stock: { lte: 10 } },
          select: { id: true, name: true, stock: true, imageUrl: true },
          orderBy: { stock: "asc" },
          take: 5,
        }),
        prisma.order.findMany({
          include: { items: true },
          orderBy: { createdAt: "desc" },
          take: 6,
        }),
      ]);

    const statusCounts = await prisma.order.groupBy({
      by: ["status"],
      _count: { id: true },
    });

    return NextResponse.json({
      stats: {
        totalSales: Number(salesAgg._sum.totalAmount ?? 0),
        totalOrders,
        totalCustomers,
        totalProducts,
      },
      statusBreakdown: statusCounts.map((s) => ({
        status: s.status,
        count: s._count.id,
      })),
      lowStockProducts,
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        fullName: o.fullName,
        email: o.email,
        totalAmount: Number(o.totalAmount),
        status: o.status,
        itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
        createdAt: o.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return handleApiError(error, "Unable to load admin overview.");
  }
}
