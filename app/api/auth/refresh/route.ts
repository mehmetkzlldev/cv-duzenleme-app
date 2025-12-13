// Refresh Token API Route
// POST /api/auth/refresh
// Body: { refreshToken: string }
// Rotates refresh token and returns new access token

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth, signIn } from "@/lib/auth";
import {
  verifyRefreshToken,
  rotateRefreshToken,
} from "@/lib/security/tokens";
import { logAuditEvent } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

export const dynamic = 'force-dynamic';

const refreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token gereklidir"),
});

export async function POST(request: NextRequest) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  try {
    const body = await request.json();
    const validationResult = refreshSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: validationResult.error.errors[0]?.message || "Geçersiz istek",
        },
        { status: 400 }
      );
    }

    const { refreshToken } = validationResult.data;

    // Refresh token'ı doğrula
    const verification = await verifyRefreshToken(refreshToken);

    if (!verification.valid || !verification.userId) {
      await logAuditEvent("refresh_rotate_fail", {
        ipAddress,
        userAgent,
        metadata: { reason: verification.error || "invalid_token" },
      });

      return NextResponse.json(
        {
          error: verification.error || "Geçersiz veya süresi dolmuş token",
        },
        { status: 401 }
      );
    }

    // Token rotasyonu: Eski token'ı iptal et, yeni token oluştur
    const rotationResult = await rotateRefreshToken(
      refreshToken,
      verification.userId,
      userAgent || undefined
    );

    // Yeni access token için session oluştur (Next-Auth signIn kullanarak)
    // Not: Next-Auth v5'te refresh token mekanizması JWT tabanlı olduğu için
    // burada session'ı yenilemek için farklı bir yaklaşım gerekebilir
    // Şimdilik sadece refresh token döndürüyoruz
    // Access token Next-Auth session token olarak cookie'de saklanıyor

    // Audit log
    await logAuditEvent("refresh_rotate_success", {
      userId: verification.userId,
      ipAddress,
      userAgent,
      metadata: { tokenRotated: true },
    });

    return NextResponse.json(
      {
        success: true,
        refreshToken: rotationResult.newToken,
        message: "Token yenilendi",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Refresh token error:", error);
    return NextResponse.json(
      {
        error: "Token yenileme hatası",
      },
      { status: 500 }
    );
  }
}
