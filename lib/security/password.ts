// Password Security Utilities
// Şifre politikası, validasyon ve hashleme

import bcrypt from "bcryptjs";
import { z } from "zod";

// Zayıf şifre blacklist
const WEAK_PASSWORDS = [
  "password",
  "123456",
  "12345678",
  "qwerty",
  "abc123",
  "password123",
  "admin",
  "letmein",
  "welcome",
  "monkey",
  "1234567890",
  "password1",
  "sunshine",
  "princess",
  "football",
  "iloveyou",
  "1234567",
  "trustno1",
  "000000",
  "123123",
];

// Şifre validasyon şeması
export const passwordSchema = z
  .string()
  .min(10, "Şifre en az 10 karakter olmalıdır")
  .max(128, "Şifre çok uzun (maksimum 128 karakter)")
  .refine(
    (password) => /[a-z]/.test(password),
    "Şifre en az bir küçük harf içermelidir"
  )
  .refine(
    (password) => /[A-Z]/.test(password),
    "Şifre en az bir büyük harf içermelidir"
  )
  .refine(
    (password) => /[0-9]/.test(password),
    "Şifre en az bir rakam içermelidir"
  )
  .refine(
    (password) => /[^a-zA-Z0-9]/.test(password),
    "Şifre en az bir özel karakter içermelidir"
  );

/**
 * Şifre gücünü kontrol et
 */
export function validatePasswordStrength(
  password: string,
  email?: string,
  name?: string
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Minimum uzunluk
  if (password.length < 10) {
    errors.push("Şifre en az 10 karakter olmalıdır");
  }

  // Maksimum uzunluk
  if (password.length > 128) {
    errors.push("Şifre çok uzun (maksimum 128 karakter)");
  }

  // Küçük harf kontrolü
  if (!/[a-z]/.test(password)) {
    errors.push("Şifre en az bir küçük harf içermelidir");
  }

  // Büyük harf kontrolü
  if (!/[A-Z]/.test(password)) {
    errors.push("Şifre en az bir büyük harf içermelidir");
  }

  // Rakam kontrolü
  if (!/[0-9]/.test(password)) {
    errors.push("Şifre en az bir rakam içermelidir");
  }

  // Özel karakter kontrolü
  if (!/[^a-zA-Z0-9]/.test(password)) {
    errors.push("Şifre en az bir özel karakter içermelidir");
  }

  // Zayıf şifre kontrolü
  const lowerPassword = password.toLowerCase();
  if (WEAK_PASSWORDS.some((weak) => lowerPassword.includes(weak))) {
    errors.push("Bu şifre çok yaygın kullanılıyor, lütfen daha güçlü bir şifre seçin");
  }

  // Tekrar eden karakter kontrolü (3+ aynı karakter yan yana)
  if (/(.)\1{2,}/.test(password)) {
    errors.push("Şifre aynı karakterin 3 veya daha fazla tekrarını içermemelidir");
  }

  // Email içerme kontrolü
  if (email) {
    const emailLocal = email.split("@")[0].toLowerCase();
    if (password.toLowerCase().includes(emailLocal)) {
      errors.push("Şifre email adresinizi içermemelidir");
    }
  }

  // İsim içerme kontrolü
  if (name) {
    const nameParts = name.toLowerCase().split(/\s+/);
    for (const part of nameParts) {
      if (part.length > 2 && password.toLowerCase().includes(part)) {
        errors.push("Şifre adınızı içermemelidir");
        break;
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Şifreyi hashle (bcrypt)
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12; // Production için güvenli salt rounds
  return bcrypt.hash(password, saltRounds);
}

/**
 * Şifreyi doğrula
 */
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

