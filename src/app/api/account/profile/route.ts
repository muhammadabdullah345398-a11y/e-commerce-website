import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, signSessionToken, attachSessionCookie } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validation";
import { handleApiError } from "@/lib/api-error";

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const data = profileUpdateSchema.parse(body);

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name: data.name,
        phone: data.phone || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    const token = await signSessionToken({
      userId: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
    });

    const response = NextResponse.json({
      user: { ...updated, createdAt: updated.createdAt.toISOString() },
    });
    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    return handleApiError(error, "Unable to update profile.");
  }
}
