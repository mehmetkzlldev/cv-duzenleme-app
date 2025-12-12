// Next-Auth API Route Handler
//
// Next-Auth v5 (Auth.js) ile App Router entegrasyonu
// Bu route Next-Auth'un tüm endpoint'lerini handle eder:
// - /api/auth/signin
// - /api/auth/signout
// - /api/auth/callback
// - /api/auth/session
// - /api/auth/csrf

import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;

