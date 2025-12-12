// Token Utilities
// Email verification, password reset ve refresh token yönetimi

import { randomBytes, createHash } from "crypto";
import { prisma } from "@/lib/prisma";

/**
 * Güvenli random token oluştur
 */
export function generateSecureToken(length: number = 32): string {
  return randomBytes(length).toString("hex");
}

/**
 * Token'ı hashle (SHA-256)
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Email verification token oluştur ve kaydet
 */
export async function createEmailVerificationToken(
  userId: string,
  expiresInMinutes: number = 60 * 24 // 24 saat
): Promise<string> {
  // Eski token'ları iptal et
  await prisma.emailVerificationToken.updateMany({
    where: {
      userId,
      used: false,
    },
    data: {
      used: true,
      usedAt: new Date(),
    },
  });

  // Yeni token oluştur
  const token = generateSecureToken();
  const hashedToken = hashToken(token);
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);

  await prisma.emailVerificationToken.create({
    data: {
      token: hashedToken,
      userId,
      expiresAt,
    },
  });

  return token;
}

/**
 * Email verification token'ı doğrula
 */
export async function verifyEmailToken(
  token: string
): Promise<{ valid: boolean; userId?: string; error?: string }> {
  const hashedToken = hashToken(token);

  const tokenRecord = await prisma.emailVerificationToken.findUnique({
    where: {
      token: hashedToken,
    },
    include: {
      user: true,
    },
  });

  if (!tokenRecord) {
    return { valid: false, error: "Geçersiz token" };
  }

  if (tokenRecord.used) {
    return { valid: false, error: "Token zaten kullanılmış" };
  }

  if (tokenRecord.expiresAt < new Date()) {
    return { valid: false, error: "Token süresi dolmuş" };
  }

  // Token'ı kullanılmış olarak işaretle
  await prisma.emailVerificationToken.update({
    where: {
      id: tokenRecord.id,
    },
    data: {
      used: true,
      usedAt: new Date(),
    },
  });

  return { valid: true, userId: tokenRecord.userId };
}

/**
 * Password reset token oluştur ve kaydet
 */
export async function createPasswordResetToken(
  userId: string,
  expiresInMinutes: number = 60 // 1 saat
): Promise<string> {
  // Eski token'ları iptal et
  await prisma.passwordResetToken.updateMany({
    where: {
      userId,
      used: false,
    },
    data: {
      used: true,
      usedAt: new Date(),
    },
  });

  // Yeni token oluştur
  const token = generateSecureToken();
  const hashedToken = hashToken(token);
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      token: hashedToken,
      userId,
      expiresAt,
    },
  });

  return token;
}

/**
 * Password reset token'ı doğrula
 */
export async function verifyPasswordResetToken(
  token: string
): Promise<{ valid: boolean; userId?: string; error?: string }> {
  const hashedToken = hashToken(token);

  const tokenRecord = await prisma.passwordResetToken.findUnique({
    where: {
      token: hashedToken,
    },
  });

  if (!tokenRecord) {
    return { valid: false, error: "Geçersiz token" };
  }

  if (tokenRecord.used) {
    return { valid: false, error: "Token zaten kullanılmış" };
  }

  if (tokenRecord.expiresAt < new Date()) {
    return { valid: false, error: "Token süresi dolmuş" };
  }

  return { valid: true, userId: tokenRecord.userId };
}

/**
 * Password reset token'ı kullanılmış olarak işaretle
 */
export async function markPasswordResetTokenAsUsed(token: string): Promise<void> {
  const hashedToken = hashToken(token);
  await prisma.passwordResetToken.updateMany({
    where: {
      token: hashedToken,
      used: false,
    },
    data: {
      used: true,
      usedAt: new Date(),
    },
  });
}

/**
 * Refresh token oluştur ve kaydet
 */
export async function createRefreshToken(
  userId: string,
  deviceInfo?: string,
  expiresInDays: number = 30 // 30 gün
): Promise<string> {
  const token = generateSecureToken();
  const hashedToken = hashToken(token);
  const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: {
      token: hashedToken,
      userId,
      deviceInfo,
      expiresAt,
    },
  });

  return token;
}

/**
 * Refresh token'ı doğrula ve kullanıcı bilgisini döndür
 */
export async function verifyRefreshToken(
  token: string
): Promise<{ valid: boolean; userId?: string; tokenId?: string; error?: string }> {
  const hashedToken = hashToken(token);

  const tokenRecord = await prisma.refreshToken.findUnique({
    where: {
      token: hashedToken,
    },
  });

  if (!tokenRecord) {
    return { valid: false, error: "Geçersiz token" };
  }

  if (tokenRecord.revoked) {
    return { valid: false, error: "Token iptal edilmiş" };
  }

  if (tokenRecord.expiresAt < new Date()) {
    return { valid: false, error: "Token süresi dolmuş" };
  }

  // lastUsedAt güncelle
  await prisma.refreshToken.update({
    where: {
      id: tokenRecord.id,
    },
    data: {
      lastUsedAt: new Date(),
    },
  });

  return { valid: true, userId: tokenRecord.userId, tokenId: tokenRecord.id };
}

/**
 * Refresh token'ı iptal et (revoke)
 */
export async function revokeRefreshToken(token: string): Promise<void> {
  const hashedToken = hashToken(token);
  await prisma.refreshToken.updateMany({
    where: {
      token: hashedToken,
      revoked: false,
    },
    data: {
      revoked: true,
      revokedAt: new Date(),
    },
  });
}

/**
 * Kullanıcının tüm refresh token'larını iptal et
 */
export async function revokeAllUserRefreshTokens(userId: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: {
      userId,
      revoked: false,
    },
    data: {
      revoked: true,
      revokedAt: new Date(),
    },
  });
}

/**
 * Refresh token rotasyonu: Eski token'ı iptal et, yeni token oluştur
 */
export async function rotateRefreshToken(
  oldToken: string,
  userId: string,
  deviceInfo?: string,
  expiresInDays: number = 30
): Promise<{ newToken: string; oldTokenRevoked: boolean }> {
  // Eski token'ı iptal et
  const revokeResult = await revokeRefreshToken(oldToken);

  // Yeni token oluştur
  const newToken = await createRefreshToken(userId, deviceInfo, expiresInDays);

  return { newToken, oldTokenRevoked: true };
}

