// Forgot Password API Route
// POST /api/auth/forgot-password
// Body: { email: string }
//
// Güvenlik: Her zaman aynı mesaj döner (enumeration engeli)

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createPasswordResetToken } from "@/lib/security/tokens";
import { logAuditEvent } from "@/lib/security/audit";
import { getClientIp, getUserAgent, checkIpRateLimit } from "@/lib/security/rate-limit";

const forgotPasswordSchema = z.object({
  email: z.string().email("Geçerli bir email adresi giriniz"),
});

export async function POST(request: NextRequest) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  try {
    // IP bazlı rate limit
    const ipLimit = await checkIpRateLimit(ipAddress, "passwordReset");
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          message:
            "Eğer bu email adresi kayıtlıysa, şifre sıfırlama linki email adresinize gönderildi.",
        },
        { status: 200 } // Her zaman 200 dön (enumeration engeli)
      );
    }

    const body = await request.json();
    const validationResult = forgotPasswordSchema.safeParse(body);

    if (!validationResult.success) {
      // Generic message (enumeration engeli)
      return NextResponse.json(
        {
          message:
            "Eğer bu email adresi kayıtlıysa, şifre sıfırlama linki email adresinize gönderildi.",
        },
        { status: 200 }
      );
    }

    const { email } = validationResult.data;
    const normalizedEmail = email.toLowerCase().trim();

    // Kullanıcıyı bul (ama enumeration engeli için her zaman aynı mesaj)
    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (user && user.emailVerified) {
      // Password reset token oluştur
      const resetToken = await createPasswordResetToken(user.id);

      // Audit log
      await logAuditEvent("password_reset_request", {
        userId: user.id,
        ipAddress,
        userAgent,
        metadata: { email: normalizedEmail },
      });

      // TODO: Email gönder (production'da email service entegrasyonu)
      // Şimdilik development modda token'ı logla
      if (process.env.NODE_ENV === "development") {
        console.log(`Password reset token for ${normalizedEmail}: ${resetToken}`);
      }
    } else {
      // Kullanıcı yoksa veya email doğrulanmamışsa da logla (ama mesaj aynı)
      await logAuditEvent("password_reset_request", {
        ipAddress,
        userAgent,
        metadata: {
          email: normalizedEmail,
          reason: user ? "email_not_verified" : "user_not_found",
        },
      });
    }

    // Her zaman aynı mesaj (enumeration engeli)
    return NextResponse.json(
      {
        message:
          "Eğer bu email adresi kayıtlıysa, şifre sıfırlama linki email adresinize gönderildi.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password error:", error);

    // Hata durumunda da aynı mesaj
    return NextResponse.json(
      {
        message:
          "Eğer bu email adresi kayıtlıysa, şifre sıfırlama linki email adresinize gönderildi.",
      },
      { status: 200 }
    );
  }
}

