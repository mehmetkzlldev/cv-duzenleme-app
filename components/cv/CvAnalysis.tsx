"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Lightbulb,
  Sparkles,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { CvScoreResult } from "@/lib/types";
import CvPreview from "@/components/cv/CvPreview";

interface CvAnalysisProps {
  cvText: string;
  language: "tr" | "en";
  cvId: string;
  onImproved?: (improvedText: string) => void;
}

export default function CvAnalysis({
  cvText,
  language,
  cvId,
  onImproved,
}: CvAnalysisProps) {
  const { toast } = useToast();
  const [isScoring, setIsScoring] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [scoreResult, setScoreResult] = useState<CvScoreResult | null>(null);
  const [improvedText, setImprovedText] = useState<string | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const handleAnalyze = async () => {
    if (!cvText || cvText.trim().length === 0) {
      toast({
        title: "Hata",
        description: "CV metni boş olamaz",
        variant: "destructive",
      });
      return;
    }

    setIsScoring(true);
    setScoreResult(null);
    setImprovedText(null);
    setShowComparison(false);

    try {
      const response = await fetch("/api/score-cv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cvText,
          language,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "CV analizi başarısız oldu");
      }

      const result: CvScoreResult = await response.json();
      setScoreResult(result);
    } catch (error) {
      console.error("CV Analiz Hatası:", error);
      toast({
        title: "Hata",
        description:
          error instanceof Error
            ? error.message
            : "CV analizi sırasında bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    } finally {
      setIsScoring(false);
    }
  };

  const handleImprove = async () => {
    if (!scoreResult || scoreResult.suggestions.length === 0) {
      toast({
        title: "Hata",
        description: "İyileştirme önerileri bulunamadı",
        variant: "destructive",
      });
      return;
    }

    setIsImproving(true);

    try {
      const response = await fetch("/api/improve-cv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cvText,
          suggestions: scoreResult.suggestions,
          language,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "CV iyileştirme başarısız oldu");
      }

      const result = await response.json();
      setImprovedText(result.improvedCvText);
      setShowComparison(true);

      if (onImproved) {
        onImproved(result.improvedCvText);
      }

      toast({
        title: "Başarılı",
        description: "CV önerilere göre iyileştirildi",
      });
    } catch (error) {
      console.error("CV İyileştirme Hatası:", error);
      toast({
        title: "Hata",
        description:
          error instanceof Error
            ? error.message
            : "CV iyileştirme sırasında bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    } finally {
      setIsImproving(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadgeVariant = (score: number): "default" | "secondary" | "destructive" => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };

  return (
    <div className="space-y-6">
      {/* Analiz Butonu */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            CV Analizi
          </CardTitle>
          <CardDescription>
            CV&apos;nizi analiz edin ve iyileştirme önerileri alın
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleAnalyze}
            disabled={isScoring || !cvText || cvText.trim().length === 0}
            className="w-full"
          >
            {isScoring ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analiz Ediliyor...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                CV&apos;mi Analiz Et
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Analiz Sonuçları */}
      <AnimatePresence>
        {scoreResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Analiz Sonuçları
                  </CardTitle>
                  <Badge
                    variant={getScoreBadgeVariant(scoreResult.score)}
                    className="text-lg px-4 py-1"
                  >
                    {scoreResult.score}/100
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Skor Göstergesi */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      Genel Skor
                    </span>
                    <span className={`text-2xl font-bold ${getScoreColor(scoreResult.score)}`}>
                      {scoreResult.score}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${scoreResult.score}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className={`h-3 rounded-full ${
                        scoreResult.score >= 80
                          ? "bg-green-500"
                          : scoreResult.score >= 60
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                    />
                  </div>
                </div>

                {/* Güçlü Yönler */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2 text-green-700">
                    <TrendingUp className="w-4 h-4" />
                    Güçlü Yönler
                  </h4>
                  <ul className="space-y-2">
                    {scoreResult.strengths.map((strength, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-2 text-sm"
                      >
                        <span className="text-green-500 mt-1">✓</span>
                        <span>{strength}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* İyileştirme Önerileri */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2 text-orange-700">
                    <Lightbulb className="w-4 h-4" />
                    İyileştirme Önerileri
                  </h4>
                  <ul className="space-y-2">
                    {scoreResult.suggestions.map((suggestion, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-2 text-sm"
                      >
                        <span className="text-orange-500 mt-1">💡</span>
                        <span>{suggestion}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* İyileştirme Butonu */}
                <Button
                  onClick={handleImprove}
                  disabled={isImproving}
                  className="w-full"
                  variant="outline"
                >
                  {isImproving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      İyileştiriliyor...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Önerilere Göre CV&apos;mi Geliştir
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* İyileştirilmiş CV Önizleme */}
      <AnimatePresence>
        {improvedText && showComparison && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  İyileştirilmiş CV
                </CardTitle>
                <CardDescription>
                  Önerilere göre revize edilmiş CV metni
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Button
                      variant={!showComparison ? "default" : "outline"}
                      size="sm"
                      onClick={() => setShowComparison(false)}
                    >
                      Orijinal
                    </Button>
                    <Button
                      variant={showComparison ? "default" : "outline"}
                      size="sm"
                      onClick={() => setShowComparison(true)}
                    >
                      İyileştirilmiş
                    </Button>
                  </div>
                  <div className="border rounded-lg p-4 bg-white">
                    <CvPreview
                      cvText={showComparison ? improvedText : cvText}
                      isLoading={false}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

