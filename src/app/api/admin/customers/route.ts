import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        orders: {
          select: {
            totalAmount: true,
            status: true,
          },
        },
      },
    });

    return NextResponse.json({
      customers: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        createdAt: u.createdAt.toISOString(),
        orderCount: u.orders.length,
        totalSpent: u.orders
          .filter((o) => o.status !== "CANCELLED")
          .reduce((sum, o) => sum + Number(o.totalAmount), 0),
      })),
    });
  } catch (error) {
    return handleApiError(error, "Unable to fetch customers.");
  }
}
