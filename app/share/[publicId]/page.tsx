// Public CV Share Page
//
// Dinamik route: /share/[publicId]
// Login gerektirmeyen public CV görüntüleme sayfası

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CvPreview from "@/components/cv/CvPreview";
import DownloadButtons from "@/components/cv/DownloadButtons";
import AnimatedContainer from "@/components/ui/animated-container";

interface PageProps {
  params: {
    publicId: string;
  };
}

export default async function PublicSharePage({ params }: PageProps) {
  const { publicId } = params;

  // CV'yi publicId ile bul
  const cv = await prisma.cv.findUnique({
    where: {
      publicId: publicId,
    },
    select: {
      id: true,
      title: true,
      generatedText: true,
      isPublic: true,
      language: true,
      targetRole: true,
    },
  });

  // CV bulunamadıysa veya public değilse 404
  if (!cv || !cv.isPublic) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-5xl">
        {/* Header */}
        <AnimatedContainer variant="fadeDown" className="mb-6">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {cv.title}
              </h1>
              {cv.targetRole && (
                <p className="text-lg text-muted-foreground mb-2">{cv.targetRole}</p>
              )}
              <div className="flex items-center gap-3 mt-4">
                <div className="px-3 py-1 bg-blue-100 dark:bg-blue-900 rounded-full text-sm text-blue-700 dark:text-blue-300">
                  Paylaşılan CV
                </div>
                {cv.language && (
                  <div className="px-3 py-1 bg-purple-100 dark:bg-purple-900 rounded-full text-sm text-purple-700 dark:text-purple-300">
                    {cv.language === "tr" ? "🇹🇷 Türkçe" : "🇬🇧 İngilizce"}
                  </div>
                )}
              </div>
            </div>

            <DownloadButtons cvText={cv.generatedText} title={cv.title} />
          </div>
        </AnimatedContainer>

        {/* CV Preview */}
        <AnimatedContainer delay={0.2}>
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

        {/* Info */}
        <AnimatedContainer delay={0.3}>
          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>Bu CV paylaşılmış bir CV&apos;dir. CV sahibi tarafından oluşturulmuştur.</p>
          </div>
        </AnimatedContainer>
      </div>
    </div>
  );
}

