import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { addressSchema } from "@/lib/validation";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    const session = await requireAuth();
    const addresses = await prisma.address.findMany({
      where: { userId: session.userId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ addresses });
  } catch (error) {
    return handleApiError(error, "Unable to load addresses.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const data = addressSchema.parse(body);

    const address = await prisma.$transaction(async (tx) => {
      if (data.isDefault) {
        await tx.address.updateMany({
          where: { userId: session.userId },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: { ...data, userId: session.userId },
      });
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Unable to save address.");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await requireAuth();
    const idParam = request.nextUrl.searchParams.get("id");
    const id = Number(idParam);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid address ID." }, { status: 400 });
    }

    await prisma.address.deleteMany({
      where: { id, userId: session.userId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Unable to delete address.");
  }
}
