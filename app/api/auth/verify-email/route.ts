// Email Verification API Route
// POST /api/auth/verify-email
// Body: { token: string }

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyEmailToken } from "@/lib/security/tokens";
import { logAuditEvent } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

const verifyEmailSchema = z.object({
  token: z.string().min(1, "Token gereklidir"),
});

export async function POST(request: NextRequest) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  try {
    const body = await request.json();
    const validationResult = verifyEmailSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: validationResult.error.errors[0]?.message || "Geçersiz token",
        },
        { status: 400 }
      );
    }

    const { token } = validationResult.data;

    // Token'ı doğrula
    const verification = await verifyEmailToken(token);

    if (!verification.valid || !verification.userId) {
      await logAuditEvent("email_verify_success", {
        ipAddress,
        userAgent,
        metadata: { reason: verification.error || "invalid_token" },
      });

      return NextResponse.json(
        {
          error: verification.error || "Geçersiz veya süresi dolmuş token",
        },
        { status: 400 }
      );
    }

    // Kullanıcının email'ini doğrula
    await prisma.user.update({
      where: {
        id: verification.userId,
      },
      data: {
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });

    // Audit log
    await logAuditEvent("email_verify_success", {
      userId: verification.userId,
      ipAddress,
      userAgent,
    });

    return NextResponse.json(
      {
        message: "Email adresiniz başarıyla doğrulandı. Giriş yapabilirsiniz.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Email verification error:", error);

    await logAuditEvent("email_verify_success", {
      ipAddress,
      userAgent,
      metadata: {
        error: error instanceof Error ? error.message : "unknown_error",
      },
    });

    return NextResponse.json(
      {
        error: "Email doğrulama sırasında bir hata oluştu. Lütfen tekrar deneyin.",
      },
      { status: 500 }
    );
  }
}

