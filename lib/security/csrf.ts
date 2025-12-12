// CSRF Protection
// Double-submit cookie pattern

import { randomBytes } from "crypto";

const CSRF_TOKEN_LENGTH = 32;
const CSRF_COOKIE_NAME = "__csrf_token";
const CSRF_HEADER_NAME = "x-csrf-token";

/**
 * CSRF token oluştur
 */
export function generateCsrfToken(): string {
  return randomBytes(CSRF_TOKEN_LENGTH).toString("hex");
}

/**
 * CSRF token'ı cookie'ye set et
 */
export function setCsrfCookie(token: string): string {
  const isProduction = process.env.NODE_ENV === "production";
  const maxAge = 60 * 60 * 24; // 24 saat

  return `${CSRF_COOKIE_NAME}=${token}; Path=/; Max-Age=${maxAge}; SameSite=Lax; ${
    isProduction ? "Secure; " : ""
  }HttpOnly`;
}

/**
 * CSRF token'ı doğrula
 */
export function verifyCsrfToken(
  cookieToken: string | null,
  headerToken: string | null
): boolean {
  if (!cookieToken || !headerToken) {
    return false;
  }

  // Double-submit pattern: cookie ve header token'ları eşleşmeli
  return cookieToken === headerToken;
}

export { CSRF_COOKIE_NAME, CSRF_HEADER_NAME };

