// Dashboard Page - CV Yönetim Paneli
//
// Server Component - Session kontrolü ile korumalı sayfa
// Arama, filtreleme ve CV yönetimi özellikleri

import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { FileText, Plus, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import CvList from "@/components/dashboard/CvList";
import DashboardFilters from "@/components/dashboard/DashboardFilters";
import AnimatedContainer from "@/components/ui/animated-container";

interface SearchParams {
  q?: string;
  lang?: string;
  style?: string;
  favorite?: string;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getAuthSession();

  // Giriş yapmamış kullanıcıları login sayfasına yönlendir
  if (!session) {
    redirect("/login");
  }

  const userName = session.user.name || session.user.email?.split("@")[0] || "Kullanıcı";

  // Filtre parametrelerini al
  const searchQuery = searchParams.q?.trim() || "";
  const languageFilter = searchParams.lang || "all";
  const styleFilter = searchParams.style || "all";
  const favoriteOnly = searchParams.favorite === "1";

  // Prisma where koşulu oluştur
  const where: any = {
    userId: session.user.id,
  };

  // Arama filtresi (title, targetRole veya generatedText içinde)
  // SQLite case-sensitive olduğu için mode: "insensitive" kullanılamaz
  if (searchQuery) {
    where.OR = [
      { title: { contains: searchQuery } },
      { targetRole: { contains: searchQuery } },
      { generatedText: { contains: searchQuery } },
    ];
  }

  // Dil filtresi
  if (languageFilter !== "all") {
    where.language = languageFilter;
  }

  // Style filtresi
  if (styleFilter !== "all") {
    where.style = styleFilter;
  }

  // Favori filtresi
  if (favoriteOnly) {
    where.isFavorite = true;
  }

  // Kullanıcının CV'lerini çek
  const cvs = await prisma.cv.findMany({
    where,
    orderBy: [
      { isFavorite: "desc" }, // Önce favoriler
      { createdAt: "desc" }, // Sonra en yeni
    ],
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
      language: true,
      style: true,
      targetRole: true,
      tags: true,
      isFavorite: true,
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <AnimatedContainer variant="fadeDown" className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            CV Yönetim Paneli
          </h1>
          <p className="text-muted-foreground">
            Merhaba, <span className="font-semibold text-foreground">{userName}</span>! 👋
          </p>
        </AnimatedContainer>

        <div className="grid gap-6">
          {/* Yeni CV Oluştur Card */}
          <AnimatedContainer delay={0.1}>
            <Card className="border-2 hover:border-primary transition-colors">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                    <Plus className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <CardTitle>Yeni CV Oluştur</CardTitle>
                    <CardDescription>
                      AI ile yeni bir CV oluşturun ve kaydedin
                    </CardDescription>
                  </div>
                  <Link href="/cv">
                    <Button className="gap-2">
                      <Plus className="w-4 h-4" />
                      Oluştur
                    </Button>
                  </Link>
                </div>
              </CardHeader>
            </Card>
          </AnimatedContainer>

          {/* Kayıtlı CV'lerim */}
          <AnimatedContainer delay={0.2}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle>Kayıtlı CV&apos;lerim</CardTitle>
                      <CardDescription>
                        CV&apos;lerinizi arayın, filtreleyin ve yönetin
                      </CardDescription>
                    </div>
                  </div>
                  {cvs.length > 0 && (
                    <div className="text-sm text-muted-foreground">
                      Toplam {cvs.length} CV
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Filtreler */}
                <DashboardFilters />

                {/* CV Listesi */}
                {cvs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg">
                    <FileText className="w-16 h-16 text-muted-foreground/30 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">
                      {searchQuery || languageFilter !== "all" || styleFilter !== "all" || favoriteOnly
                        ? "Kriterlere uyan CV bulunamadı"
                        : "Henüz kayıtlı CV yok"}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-6 max-w-md">
                      {searchQuery || languageFilter !== "all" || styleFilter !== "all" || favoriteOnly
                        ? "Farklı filtreler deneyin veya yeni bir CV oluşturun."
                        : "Henüz kayıtlı bir CV'niz yok. Hemen bir tane oluştur ve profesyonel CV'nizi hazırla!"}
                    </p>
                    <Link href="/cv">
                      <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        {searchQuery || languageFilter !== "all" || styleFilter !== "all" || favoriteOnly
                          ? "Yeni CV Oluştur"
                          : "İlk CV'nizi Oluşturun"}
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <CvList
                    cvs={cvs.map((cv) => ({
                      ...cv,
                      createdAt: cv.createdAt.toISOString(),
                      updatedAt: cv.updatedAt.toISOString(),
                    }))}
                  />
                )}
              </CardContent>
            </Card>
          </AnimatedContainer>

          {/* Kullanıcı Bilgileri */}
          <AnimatedContainer delay={0.3}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LayoutDashboard className="w-5 h-5" />
                  Hesap Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Ad Soyad</p>
                    <p className="text-base">{session.user.name || "Belirtilmemiş"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Email</p>
                    <p className="text-base">{session.user.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </AnimatedContainer>
        </div>
      </div>
    </div>
  );
}
