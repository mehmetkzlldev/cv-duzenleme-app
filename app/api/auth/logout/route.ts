// Logout API Route
// POST /api/auth/logout
// Revokes refresh token and clears session

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth, signOut } from "@/lib/auth";
import { revokeRefreshToken, revokeAllUserRefreshTokens } from "@/lib/security/tokens";
import { logAuditEvent } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

export const dynamic = 'force-dynamic';

const logoutSchema = z.object({
  refreshToken: z.string().optional(),
  allDevices: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
  const ipAddress = getClientIp(request);
  const userAgent = getUserAgent(request);

  try {
    const session = await auth();
    const body = await request.json().catch(() => ({}));
    const validationResult = logoutSchema.safeParse(body);

    if (!validationResult.success) {
      // Validation hatası olsa bile logout işlemini devam ettir
    }

    const { refreshToken, allDevices = false } = validationResult.data || {};

    if (session?.user?.id) {
      // Tüm cihazlardan çıkış yap
      if (allDevices) {
        await revokeAllUserRefreshTokens(session.user.id);
        await logAuditEvent("logout_all", {
          userId: session.user.id,
          ipAddress,
          userAgent,
        });
      } else if (refreshToken) {
        // Sadece bu cihazdan çıkış yap
        await revokeRefreshToken(refreshToken);
        await logAuditEvent("logout", {
          userId: session.user.id,
          ipAddress,
          userAgent,
          metadata: { singleDevice: true },
        });
      } else {
        // Refresh token yoksa audit log kaydet
        await logAuditEvent("logout", {
          userId: session.user.id,
          ipAddress,
          userAgent,
          metadata: { noRefreshToken: true },
        });
      }
    }

    // Next-Auth session'ı temizle
    await signOut({ redirect: false });

    return NextResponse.json(
      {
        success: true,
        message: "Başarıyla çıkış yapıldı",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      {
        error: "Çıkış yapılırken bir hata oluştu",
      },
      { status: 500 }
    );
  }
}
