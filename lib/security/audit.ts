// Audit Logging
// Güvenlik olaylarını loglama

import { prisma } from "@/lib/prisma";

export type AuditAction =
  | "login_success"
  | "login_fail"
  | "register"
  | "password_reset_request"
  | "password_reset_success"
  | "email_verify_success"
  | "email_verify_fail"
  | "refresh_rotate"
  | "refresh_rotate_success"
  | "refresh_rotate_fail"
  | "logout"
  | "logout_all"
  | "token_revoke";

/**
 * Audit log kaydet
 */
export async function logAuditEvent(
  action: AuditAction,
  options: {
    userId?: string;
    ipAddress?: string | null;
    userAgent?: string | null;
    metadata?: Record<string, any>;
  }
): Promise<void> {
  try {
    // Prisma model'inin var olup olmadığını kontrol et
    if (!prisma.auditLog) {
      // Migration henüz çalıştırılmamış, log kaydetme
      if (process.env.NODE_ENV === "development") {
        console.log(`[Audit Log] ${action}:`, options);
      }
      return;
    }

    await prisma.auditLog.create({
      data: {
        userId: options.userId,
        action,
        ipAddress: options.ipAddress || null,
        userAgent: options.userAgent || null,
        metadata: options.metadata ? JSON.stringify(options.metadata) : null,
      },
    });
  } catch (error) {
    // Audit log hatası uygulamayı durdurmamalı
    console.warn("Audit log error (non-critical):", error);
  }
}

