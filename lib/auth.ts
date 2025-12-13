// Next-Auth (Auth.js) Configuration (Güvenlik Güncellemeli)
//
// Güvenlik özellikleri:
// - Rate limiting ve brute force koruması
// - Email verification kontrolü
// - Güvenli cookie ayarları
// - Generic error messages (enumeration engeli)
// - Audit logging

import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import { verifyPassword } from "./security/password";
import {
  checkLoginAttempts,
  recordLoginAttempt,
  getClientIp,
  getUserAgent,
} from "./security/rate-limit";
import { logAuditEvent } from "./security/audit";

// NEXTAUTH_SECRET kontrolü
if (!process.env.NEXTAUTH_SECRET) {
  throw new Error(
    "NEXTAUTH_SECRET environment variable is not set. Please add it to your .env file."
  );
}

const isProduction = process.env.NODE_ENV === "production";

export const authOptions = {
  session: {
    strategy: "jwt" as const,
    maxAge: 15 * 60, // 15 dakika (access token süresi)
  },
  pages: {
    signIn: "/login",
    signOut: "/",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "email@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email ve şifre gereklidir");
        }

        const email = (credentials.email as string).toLowerCase().trim();
        const ipAddress = getClientIp(req as any);
        const userAgent = getUserAgent(req as any);

        // Rate limiting kontrolü
        const attemptCheck = await checkLoginAttempts(email, ipAddress, userAgent);
        if (!attemptCheck.allowed) {
          if (attemptCheck.lockoutUntil) {
            const minutesLeft = Math.ceil(
              (attemptCheck.lockoutUntil.getTime() - Date.now()) / (60 * 1000)
            );
            throw new Error(
              `Çok fazla başarısız deneme. Lütfen ${minutesLeft} dakika sonra tekrar deneyin.`
            );
          }
          throw new Error("Çok fazla deneme. Lütfen daha sonra tekrar deneyin.");
        }

        // Kullanıcıyı bul
        const user = await prisma.user.findUnique({
          where: {
            email,
          },
        });

        // Generic error message (enumeration engeli)
        // Kullanıcı var mı yok mu bilgisini vermiyoruz
        if (!user || !user.password) {
          await recordLoginAttempt(email, false, ipAddress, userAgent);
          await logAuditEvent("login_fail", {
            ipAddress,
            userAgent,
            metadata: { email, reason: "user_not_found_or_no_password" },
          });
          throw new Error("E-posta veya şifre hatalı");
        }

        // Email doğrulama kontrolü
        if (!user.emailVerified) {
          await recordLoginAttempt(email, false, ipAddress, userAgent, user.id);
          await logAuditEvent("login_fail", {
            userId: user.id,
            ipAddress,
            userAgent,
            metadata: { email, reason: "email_not_verified" },
          });
          throw new Error(
            "Email adresiniz doğrulanmamış. Lütfen email adresinizi kontrol edin."
          );
        }

        // Şifre doğrulama
        const isPasswordValid = await verifyPassword(credentials.password as string, user.password);

        if (!isPasswordValid) {
          await recordLoginAttempt(email, false, ipAddress, userAgent, user.id);
          await logAuditEvent("login_fail", {
            userId: user.id,
            ipAddress,
            userAgent,
            metadata: { email, reason: "invalid_password" },
          });
          throw new Error("E-posta veya şifre hatalı");
        }

        // Başarılı login
        await recordLoginAttempt(email, true, ipAddress, userAgent, user.id);
        await logAuditEvent("login_success", {
          userId: user.id,
          ipAddress,
          userAgent,
          metadata: { email },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name || null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }: { token: any; user: any }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string | null;
      }
      return session;
    },
  },
  cookies: {
    sessionToken: {
      name: `${isProduction ? "__Secure-" : ""}next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax" as const,
        path: "/",
        secure: isProduction,
        maxAge: 15 * 60, // 15 dakika
      },
    },
    callbackUrl: {
      name: `${isProduction ? "__Secure-" : ""}next-auth.callback-url`,
      options: {
        httpOnly: true,
        sameSite: "lax" as const,
        path: "/",
        secure: isProduction,
      },
    },
    csrfToken: {
      name: `${isProduction ? "__Host-" : ""}next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: "lax" as const,
        path: "/",
        secure: isProduction,
      },
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

// Next-Auth v5 (Auth.js) için auth(), handlers ve diğer fonksiyonları export et
export const { auth, signIn, signOut, handlers } = NextAuth(authOptions);
