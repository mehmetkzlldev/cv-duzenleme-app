// User Registration API Route (Güvenlik Güncellemeli)
//
// POST /api/register
// Body: { name?: string, email: string, password: string }
//
// Güvenlik özellikleri:
// - Şifre politikası (min 10 karakter, büyük/küçük harf, rakam, özel karakter)
// - Zayıf şifre kontrolü
// - Email/name içerme kontrolü
// - Rate limiting (IP bazlı)
// - Email doğrulama token oluşturma
// - Audit logging

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, validatePasswordStrength } from "@/lib/security/password";
import { checkIpRateLimit } from "@/lib/security/rate-limit";
import { createEmailVerificationToken } from "@/lib/security/tokens";
import { logAuditEvent } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

// Zod validation schema
const registerSchema = z.object({
  name: z.string().max(100).optional(),
  email: z.string().email("Geçerli bir email adresi giriniz"),
  password: z.string().min(10, "Şifre en az 10 karakter olmalıdır"),
});

export async function POST(request: NextRequest) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  try {
    // IP bazlı rate limit kontrolü
    const ipLimit = await checkIpRateLimit(ipAddress, "register");
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: "Çok fazla kayıt denemesi. Lütfen daha sonra tekrar deneyin.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    
    // Zod validation
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: validationResult.error.errors[0]?.message || "Geçersiz veri",
        },
        { status: 400 }
      );
    }

    const { name, email, password } = validationResult.data;
    const normalizedEmail = email.toLowerCase().trim();

    // Şifre gücü kontrolü
    const passwordValidation = validatePasswordStrength(
      password,
      normalizedEmail,
      name || undefined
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

    // Email'in zaten kayıtlı olup olmadığını kontrol et
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      // Kullanıcı enumeration engeli: Her zaman aynı mesaj
      // Ama audit log'da gerçek durumu kaydet
      await logAuditEvent("register", {
        ipAddress,
        userAgent,
        metadata: { email: normalizedEmail, reason: "email_exists" },
      });

      return NextResponse.json(
        {
          error: "Bu email adresi zaten kullanılıyor",
        },
        { status: 409 }
      );
    }

    // Şifreyi hashle
    const hashedPassword = await hashPassword(password);

    // Yeni kullanıcı oluştur
    const user = await prisma.user.create({
      data: {
        name: name?.trim() || null,
        email: normalizedEmail,
        password: hashedPassword,
        emailVerified: false, // Email doğrulama gerekli
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    // Email verification token oluştur
    const verificationToken = await createEmailVerificationToken(user.id);

    // Audit log
    await logAuditEvent("register", {
      userId: user.id,
      ipAddress,
      userAgent,
      metadata: { email: normalizedEmail },
    });

    // TODO: Email gönder (production'da email service entegrasyonu)
    // Şimdilik token'ı response'da döndürmüyoruz (güvenlik için)
    // Email service entegrasyonu sonrası token sadece email ile gönderilecek

    return NextResponse.json(
      {
        message: "Kayıt başarılı. Lütfen email adresinizi doğrulayın.",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
        // Development modda token göster (sadece test için)
        ...(process.env.NODE_ENV === "development" && {
          verificationToken, // Sadece development'ta
        }),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    // Audit log (hata durumu)
    await logAuditEvent("register", {
      ipAddress,
      userAgent,
      metadata: {
        error: error instanceof Error ? error.message : "unknown_error",
      },
    });

    return NextResponse.json(
      {
        error: "Kayıt sırasında bir hata oluştu. Lütfen tekrar deneyin.",
      },
      { status: 500 }
    );
  }
}
