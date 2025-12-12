// CV Creation Page
//
// Server Component Wrapper - Session kontrolü için
// Client Component'e session durumunu props olarak geçirir

import { getAuthSession } from "@/lib/auth-server";
import CVPageClient from "@/components/cv/CVPageClient";

export default async function CVPage() {
  const session = await getAuthSession();

  return <CVPageClient session={session} />;
}
