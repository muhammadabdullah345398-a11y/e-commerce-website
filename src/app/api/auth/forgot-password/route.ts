import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validation";
import { handleApiError } from "@/lib/api-error";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = forgotPasswordSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Return neutral message if user doesn't exist to prevent email enumeration
    if (!user) {
      return NextResponse.json({
        message:
          "If an account exists for this email, a reset token has been issued.",
      });
    }

    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");
    const expiry = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetTokenHash: tokenHash,
        resetTokenExpiry: expiry,
      },
    });

    // In production, send rawToken via transactional email (Resend / Nodemailer).
    // In local development (no SMTP configured), return devResetToken for testing.
    return NextResponse.json({
      message: "Password reset token generated (valid for 30 minutes).",
      ...(process.env.NODE_ENV !== "production" ? { devResetToken: rawToken } : {}),
    });
  } catch (error) {
    return handleApiError(error, "Unable to process password reset request.");
  }
}
