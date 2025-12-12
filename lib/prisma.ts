// Prisma Client Singleton
// 
// Gerekli paketler:
// npm install @prisma/client
//
// Next.js'te Prisma Client'i singleton pattern ile kullanmak
// development sırasında hot-reload sorunlarını önler

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

