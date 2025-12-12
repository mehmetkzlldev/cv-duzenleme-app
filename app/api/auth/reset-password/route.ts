// Reset Password API Route
// POST /api/auth/reset-password
// Body: { token: string, newPassword: string }

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  verifyPasswordResetToken,
  markPasswordResetTokenAsUsed,
} from "@/lib/security/tokens";
import { hashPassword, validatePasswordStrength } from "@/lib/security/password";
import { logAuditEvent } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token gereklidir"),
  newPassword: z.string().min(10, "Şifre en az 10 karakter olmalıdır"),
});

export async function POST(request: NextRequest) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  try {
    const body = await request.json();
    const validationResult = resetPasswordSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: validationResult.error.errors[0]?.message || "Geçersiz veri",
        },
        { status: 400 }
      );
    }

    const { token, newPassword } = validationResult.data;

    // Token'ı doğrula
    const verification = await verifyPasswordResetToken(token);

    if (!verification.valid || !verification.userId) {
      return NextResponse.json(
        {
          error: verification.error || "Geçersiz veya süresi dolmuş token",
        },
        { status: 400 }
      );
    }

    // Kullanıcıyı al
    const user = await prisma.user.findUnique({
      where: {
        id: verification.userId,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          error: "Kullanıcı bulunamadı",
        },
        { status: 404 }
      );
    }

    // Şifre gücü kontrolü
    const passwordValidation = validatePasswordStrength(
      newPassword,
      user.email,
      user.name || undefined
    );

    if (!passwordValidation.valid) {
      return NextResponse.json(
        {
          error: passwordValidation.errors[0] || "Şifre gereksinimleri karşılanmıyor",
          errors: passwordValidation.errors,
        },
        { status: 400 }
      );
    }

    // Şifreyi hashle ve güncelle
    const hashedPassword = await hashPassword(newPassword);
    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        password: hashedPassword,
      },
    });

    // Token'ı kullanılmış olarak işaretle
    await markPasswordResetTokenAsUsed(token);

    // Audit log
    await logAuditEvent("password_reset_success", {
      userId: user.id,
      ipAddress,
      userAgent,
      metadata: { email: user.email },
    });

    return NextResponse.json(
      {
        message: "Şifreniz başarıyla güncellendi. Giriş yapabilirsiniz.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Reset password error:", error);

    await logAuditEvent("password_reset_success", {
      ipAddress,
      userAgent,
      metadata: {
        error: error instanceof Error ? error.message : "unknown_error",
      },
    });

    return NextResponse.json(
      {
        error: "Şifre sıfırlama sırasında bir hata oluştu. Lütfen tekrar deneyin.",
      },
      { status: 500 }
    );
  }
}

