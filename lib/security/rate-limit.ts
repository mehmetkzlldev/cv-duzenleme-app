// Rate Limiting ve Brute Force Koruması
// IP ve email bazlı rate limiting

import { prisma } from "@/lib/prisma";

// Rate limit ayarları
const RATE_LIMIT_CONFIG = {
  // Login denemeleri
  login: {
    maxAttempts: 5, // Maksimum deneme sayısı
    windowMinutes: 10, // Zaman penceresi (dakika)
    lockoutMinutes: 15, // Kilit süresi (dakika)
  },
  // Register denemeleri
  register: {
    maxAttempts: 3,
    windowMinutes: 15,
  },
  // Password reset denemeleri
  passwordReset: {
    maxAttempts: 3,
    windowMinutes: 60,
  },
  // Email verification denemeleri
  emailVerify: {
    maxAttempts: 5,
    windowMinutes: 15,
  },
};

/**
 * IP adresini al (X-Forwarded-For header'ından veya direkt)
 */
export function getClientIp(request: Request | any): string | null {
  // Next-Auth request objesi veya NextRequest
  const headers = request.headers || (request as any)?.headers;
  if (!headers) return null;
  
  const forwarded = headers.get?.("x-forwarded-for") || headers["x-forwarded-for"];
  if (forwarded) {
    return String(forwarded).split(",")[0].trim();
  }
  const realIp = headers.get?.("x-real-ip") || headers["x-real-ip"];
  if (realIp) {
    return String(realIp);
  }
  return null;
}

/**
 * User agent'ı al
 */
export function getUserAgent(request: Request | any): string | null {
  const headers = request.headers || (request as any)?.headers;
  if (!headers) return null;
  
  const userAgent = headers.get?.("user-agent") || headers["user-agent"];
  return userAgent ? String(userAgent) : null;
}

/**
 * Login denemelerini kontrol et ve kaydet
 */
export async function checkLoginAttempts(
  email: string,
  ipAddress: string | null,
  userAgent: string | null
): Promise<{ allowed: boolean; lockoutUntil?: Date; remainingAttempts: number }> {
  try {
    // Prisma model'inin var olup olmadığını kontrol et
    if (!prisma.loginAttempt) {
      // Migration henüz çalıştırılmamış, rate limiting'i atla
      return { allowed: true, remainingAttempts: 5 };
    }

    const config = RATE_LIMIT_CONFIG.login;
    const windowStart = new Date(Date.now() - config.windowMinutes * 60 * 1000);

    // Son denemeleri al
    const recentAttempts = await prisma.loginAttempt.findMany({
      where: {
        email: email.toLowerCase(),
        createdAt: {
          gte: windowStart,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

  // Başarısız deneme sayısı
  const failedAttempts = recentAttempts.filter((a) => !a.success);
  const attemptCount = failedAttempts.length;

  // Kilit kontrolü
  const lockedAttempt = recentAttempts.find((a) => a.lockedUntil && a.lockedUntil > new Date());
  if (lockedAttempt && lockedAttempt.lockedUntil) {
    return {
      allowed: false,
      lockoutUntil: lockedAttempt.lockedUntil,
      remainingAttempts: 0,
    };
  }

  // Rate limit kontrolü
  if (attemptCount >= config.maxAttempts) {
    // Kilit oluştur
    const lockoutUntil = new Date(Date.now() + config.lockoutMinutes * 60 * 1000);
    
    // Tüm aktif denemeleri güncelle
    await prisma.loginAttempt.updateMany({
      where: {
        email: email.toLowerCase(),
        createdAt: {
          gte: windowStart,
        },
        lockedUntil: null,
      },
      data: {
        lockedUntil: lockoutUntil,
        attemptCount: attemptCount + 1,
      },
    });

    return {
      allowed: false,
      lockoutUntil,
      remainingAttempts: 0,
    };
  }

    return {
      allowed: true,
      remainingAttempts: config.maxAttempts - attemptCount,
    };
  } catch (error) {
    // Hata durumunda rate limiting'i atla (graceful degradation)
    console.warn("Login attempt check failed, allowing request:", error);
    return { allowed: true, remainingAttempts: 5 };
  }
}

/**
 * Login denemesini kaydet
 */
export async function recordLoginAttempt(
  email: string,
  success: boolean,
  ipAddress: string | null,
  userAgent: string | null,
  userId?: string
): Promise<void> {
  try {
    // Prisma model'inin var olup olmadığını kontrol et
    if (!prisma.loginAttempt) {
      // Migration henüz çalıştırılmamış, kayıt yapma
      return;
    }

    await prisma.loginAttempt.create({
      data: {
        email: email.toLowerCase(),
        ipAddress,
        userAgent,
        success,
        attemptCount: 1,
      },
    });

    // Başarılı login ise eski denemeleri temizle (opsiyonel)
    if (success) {
      // Son 30 günün denemelerini tut, eskilerini sil
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      await prisma.loginAttempt.deleteMany({
        where: {
          email: email.toLowerCase(),
          createdAt: {
            lt: thirtyDaysAgo,
          },
        },
      });
    }
  } catch (error) {
    // Hata durumunda sessizce devam et (graceful degradation)
    console.warn("Failed to record login attempt:", error);
  }
}

/**
 * IP bazlı rate limit kontrolü
 */
export async function checkIpRateLimit(
  ipAddress: string | null,
  action: "login" | "register" | "passwordReset" | "emailVerify"
): Promise<{ allowed: boolean; retryAfter?: number }> {
  if (!ipAddress) {
    return { allowed: true };
  }

  try {
    // Prisma model'inin var olup olmadığını kontrol et
    if (!prisma.loginAttempt) {
      // Migration henüz çalıştırılmamış, rate limiting'i atla
      return { allowed: true };
    }

    const config = RATE_LIMIT_CONFIG[action];
    const windowStart = new Date(Date.now() - config.windowMinutes * 60 * 1000);

    // IP bazlı denemeleri say
    const attempts = await prisma.loginAttempt.count({
      where: {
        ipAddress,
        createdAt: {
          gte: windowStart,
        },
      },
    });

    if (attempts >= config.maxAttempts * 2) {
      // IP bazlı limit daha sıkı (2x)
      const retryAfter = config.windowMinutes * 60;
      return {
        allowed: false,
        retryAfter,
      };
    }

    return { allowed: true };
  } catch (error) {
    // Hata durumunda rate limiting'i atla (graceful degradation)
    console.warn("Rate limit check failed, allowing request:", error);
    return { allowed: true };
  }
}

