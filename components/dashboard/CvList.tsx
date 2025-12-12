"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, Trash2, Star, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";

interface CvListItem {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  language?: string | null;
  style?: string | null;
  targetRole?: string | null;
  tags?: string | null; // JSON string
  isFavorite?: boolean;
}

interface CvListProps {
  cvs: CvListItem[];
}

export default function CvList({ cvs }: CvListProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [favoriteStates, setFavoriteStates] = useState<Record<string, boolean>>(
    Object.fromEntries(cvs.map((cv) => [cv.id, cv.isFavorite || false]))
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("tr-TR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`"${title}" adlı CV'yi silmek istediğinizden emin misiniz?`)) {
      return;
    }

    setDeletingId(id);

    try {
      const response = await fetch(`/api/cv/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "CV silinirken hata oluştu");
      }

      toast({
        title: "CV silindi",
        description: `"${title}" başarıyla silindi.`,
        variant: "default",
      });

      router.refresh();
    } catch (error) {
      toast({
        title: "Hata",
        description: error instanceof Error ? error.message : "CV silinirken bir hata oluştu",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleFavorite = async (id: string, currentState: boolean) => {
    // Optimistic update
    setFavoriteStates((prev) => ({ ...prev, [id]: !currentState }));

    try {
      const response = await fetch(`/api/cv/${id}/favorite`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isFavorite: !currentState }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Favori durumu güncellenirken hata oluştu");
      }

      // Başarılı - state zaten güncellenmiş
    } catch (error) {
      // Hata durumunda geri al
      setFavoriteStates((prev) => ({ ...prev, [id]: currentState }));

      toast({
        title: "Hata",
        description: error instanceof Error ? error.message : "Favori durumu güncellenirken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  const parseTags = (tagsJson: string | null | undefined): string[] => {
    if (!tagsJson) return [];
    try {
      const parsed = JSON.parse(tagsJson);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const getStyleLabel = (style: string | null | undefined): string => {
    const labels: Record<string, string> = {
      corporate: "Kurumsal",
      creative: "Yaratıcı",
      minimal: "Minimal",
      startup: "Startup",
    };
    return style ? labels[style] || style : "";
  };

  if (cvs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Henüz bu kriterlere uyan CV bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {cvs.map((cv, index) => {
        const tags = parseTags(cv.tags);
        const isFavorite = favoriteStates[cv.id] || false;

        return (
          <motion.div
            key={cv.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-3 mb-2">
                      <button
                        onClick={() => handleToggleFavorite(cv.id, isFavorite)}
                        className="mt-1 flex-shrink-0"
                        aria-label={isFavorite ? "Favorilerden çıkar" : "Favorilere ekle"}
                      >
                        <Star
                          className={`w-5 h-5 transition-colors ${
                            isFavorite
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-muted-foreground hover:text-yellow-400"
                          }`}
                        />
                      </button>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold mb-1 truncate">{cv.title}</h3>
                        {cv.targetRole && (
                          <p className="text-sm text-muted-foreground mb-2">{cv.targetRole}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      {cv.language && (
                        <Badge variant="outline" className="text-xs">
                          {cv.language === "tr" ? "🇹🇷 Türkçe" : "🇬🇧 İngilizce"}
                        </Badge>
                      )}
                      {cv.style && (
                        <Badge variant="outline" className="text-xs">
                          {getStyleLabel(cv.style)}
                        </Badge>
                      )}
                      {tags.map((tag, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(cv.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link href={`/cv/${cv.id}`}>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Eye className="w-4 h-4" />
                        Görüntüle
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(cv.id, cv.title)}
                      disabled={deletingId === cv.id}
                      className="gap-2 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                      {deletingId === cv.id ? "Siliniyor..." : "Sil"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
