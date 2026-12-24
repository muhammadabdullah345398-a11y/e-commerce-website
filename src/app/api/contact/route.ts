import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validation";
import { handleApiError } from "@/lib/api-error";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = contactSchema.parse(body);

    await prisma.contactMessage.create({ data });

    return NextResponse.json(
      { message: "Thank you for contacting Atelier Noir." },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Unable to send your message.");
  }
}
