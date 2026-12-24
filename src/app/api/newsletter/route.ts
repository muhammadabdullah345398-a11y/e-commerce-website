import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { newsletterSchema } from "@/lib/validation";
import { handleApiError } from "@/lib/api-error";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = newsletterSchema.parse(body);

    const normalized = email.toLowerCase();
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email: normalized },
    });

    if (existing) {
      return NextResponse.json({
        message: "You are already subscribed to Atelier Noir private updates.",
      });
    }

    await prisma.newsletterSubscriber.create({
      data: { email: normalized },
    });

    return NextResponse.json(
      { message: "Welcome to Atelier Noir. You're on our private preview list." },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Unable to subscribe right now.");
  }
}
