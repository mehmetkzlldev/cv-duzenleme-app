// Server-side authentication utilities
//
// Next.js App Router'da server component'lerde session almak için
// getServerSession kullanılır

import { auth } from "./auth";

/**
 * Server component'lerde session almak için kullanılır
 * Next-Auth v5 (Auth.js) için auth() fonksiyonu kullanılır
 * 
 * @returns Session object veya null (kullanıcı giriş yapmamışsa)
 * 
 * @example
 * ```tsx
 * // app/dashboard/page.tsx (Server Component)
 * import { getAuthSession } from "@/lib/auth-server";
 * 
 * export default async function Dashboard() {
 *   const session = await getAuthSession();
 *   if (!session) {
 *     redirect("/login");
 *   }
 *   // ...
 * }
 * ```
 */
export async function getAuthSession() {
  return await auth();
}

