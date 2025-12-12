// CV Detail Page
//
// Dinamik route: /cv/[id]
// Kullanıcının CV detay sayfası
// Sadece kullanıcının kendi CV'sini görebilmesini sağlar

import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getAuthSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Download, FileText, Calendar, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CvPreview from "@/components/cv/CvPreview";
import DownloadButtons from "@/components/cv/DownloadButtons";
import TagManager from "@/components/cv/TagManager";
import PublicLinkManager from "@/components/cv/PublicLinkManager";
import CvAnalysis from "@/components/cv/CvAnalysis";
import AnimatedContainer from "@/components/ui/animated-container";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function CvDetailPage({ params }: PageProps) {
  const session = await getAuthSession();

  // Giriş yapmamış kullanıcıları login sayfasına yönlendir
  if (!session) {
    redirect("/login");
  }

  const cvId = params.id;

  // CV'yi veritabanından çek
  const cv = await prisma.cv.findUnique({
    where: {
      id: cvId,
    },
    select: {
      id: true,
      userId: true,
      title: true,
      createdAt: true,
      updatedAt: true,
      generatedText: true,
      rawData: true,
      tags: true,
      isPublic: true,
      publicId: true,
      language: true,
    },
  });

  // CV bulunamadıysa 404
  if (!cv) {
    notFound();
  }

  // CV kullanıcıya ait değilse 404 (güvenlik için)
  if (cv.userId !== session.user.id) {
    notFound();
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("tr-TR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  // Tags'i parse et
  const parseTags = (tagsJson: string | null | undefined): string[] => {
    if (!tagsJson) return [];
    try {
      const parsed = JSON.parse(tagsJson);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const cvTags = parseTags(cv.tags);

  // Language'i belirle (rawData'dan veya database'den)
  const cvLanguage = (cv.language as "tr" | "en") || "tr";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-5xl">
        {/* Header */}
        <AnimatedContainer variant="fadeDown" className="mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mb-4 gap-2">
              <ArrowLeft className="w-4 h-4" />
              Dashboard&apos;a Dön
            </Button>
          </Link>

          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {cv.title}
              </h1>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Oluşturulma: {formatDate(cv.createdAt)}</span>
                </div>
                {cv.updatedAt.getTime() !== cv.createdAt.getTime() && (
                  <div className="flex items-center gap-2">
                    <Edit className="w-4 h-4" />
                    <span>Güncellenme: {formatDate(cv.updatedAt)}</span>
                  </div>
                )}
              </div>
            </div>

            <DownloadButtons cvText={cv.generatedText} title={cv.title} />
          </div>
        </AnimatedContainer>

        {/* CV Analiz */}
        <AnimatedContainer delay={0.1} className="mb-6">
          <CvAnalysis
            cvText={cv.generatedText}
            language={cvLanguage}
            cvId={cv.id}
          />
        </AnimatedContainer>

        {/* Tag Manager ve Public Link */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <AnimatedContainer delay={0.15}>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">CV Yönetimi</CardTitle>
              </CardHeader>
              <CardContent>
                <TagManager cvId={cv.id} initialTags={cvTags} />
              </CardContent>
            </Card>
          </AnimatedContainer>

          <AnimatedContainer delay={0.2}>
            <PublicLinkManager
              cvId={cv.id}
              isPublic={cv.isPublic || false}
              publicId={cv.publicId}
            />
          </AnimatedContainer>
        </div>

        {/* CV Preview */}
        <AnimatedContainer delay={0.25}>
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                CV Önizleme
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CvPreview cvText={cv.generatedText} isLoading={false} />
            </CardContent>
          </Card>
        </AnimatedContainer>
      </div>
    </div>
  );
}

