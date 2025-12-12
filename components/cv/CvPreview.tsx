"use client";

import { motion } from "framer-motion";
import { FileText, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CvPreviewProps } from "@/lib/types";
import { shimmerVariants } from "@/lib/constants";

export default function CvPreview({ cvText, isLoading }: CvPreviewProps) {
  if (isLoading) {
    return (
      <Card className="border-2 shadow-lg relative overflow-hidden">
        <CardContent className="p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6 relative"
          >
            <motion.div
              variants={shimmerVariants}
              animate="shimmer"
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent bg-[length:200%_100%] pointer-events-none z-10"
            />

            <div className="space-y-3 border-b pb-4 relative z-0">
              <Skeleton className="h-8 w-48" />
              <div className="flex gap-4 flex-wrap">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>

            <div className="space-y-2 relative z-0">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>

            <div className="space-y-4 relative z-0">
              <Skeleton className="h-5 w-32" />
              {[1, 2].map((i) => (
                <div key={i} className="space-y-2 pl-4 border-l-2 border-muted">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                </div>
              ))}
            </div>

            <div className="space-y-3 relative z-0">
              <Skeleton className="h-5 w-28" />
              {[1, 2].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-64" />
                </div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col items-center justify-center py-8 mt-6 border-t relative z-0"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                <Loader2 className="w-8 h-8 text-primary" />
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-sm font-medium text-muted-foreground mt-4"
              >
                CV'niz hazırlanıyor...
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-xs text-muted-foreground mt-1"
              >
                Lütfen bekleyin
              </motion.p>
            </motion.div>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  if (!cvText || cvText.trim().length === 0) {
    return (
      <Card className="border-2 shadow-lg">
        <CardContent className="p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            >
              <FileText className="w-20 h-20 text-muted-foreground/30 mx-auto mb-6" />
            </motion.div>
            <motion.h3
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-lg font-semibold text-foreground mb-2"
            >
              Henüz CV oluşturulmadı
            </motion.h3>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-sm text-muted-foreground max-w-sm"
            >
              Formu doldurup CV'ni oluşturduğunda, önizleme burada görünecek.
            </motion.p>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  const formatTextWithSections = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, index) => {
      const trimmed = line.trim();

      const isSectionHeader =
        /^[A-ZÇĞİÖŞÜ\s]+$/.test(trimmed) &&
        trimmed.length > 2 &&
        trimmed.length < 50 &&
        !trimmed.includes(":") &&
        !trimmed.includes("•") &&
        !trimmed.includes("-") &&
        index > 0;

      if (isSectionHeader && trimmed.length > 0) {
        return { type: "header" as const, text: trimmed, key: `header-${index}` };
      }

      if (trimmed.endsWith(":") && trimmed.length > 2) {
        return { type: "subheader" as const, text: trimmed, key: `subheader-${index}` };
      }

      return { type: "text" as const, text: line, key: `text-${index}` };
    });
  };

  const formattedLines = formatTextWithSections(cvText);

  return (
    <Card className="border-2 shadow-lg">
      <CardContent className="p-6 max-h-[70vh] overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="prose prose-sm max-w-none dark:prose-invert"
        >
          <div className="space-y-4 font-sans">
            {formattedLines.map((line) => {
              if (line.type === "header") {
                return (
                  <motion.h2
                    key={line.key}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-lg font-bold text-foreground mt-6 mb-3 pt-4 border-t first:border-t-0 first:pt-0"
                  >
                    {line.text}
                  </motion.h2>
                );
              }

              if (line.type === "subheader") {
                return (
                  <motion.h3
                    key={line.key}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-base font-semibold text-foreground mt-4 mb-2"
                  >
                    {line.text}
                  </motion.h3>
                );
              }

              const trimmed = line.text.trim();

              if (trimmed.length === 0) {
                return <div key={line.key} className="h-2" />;
              }

              if (/^[•\-\*]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed)) {
                return (
                  <motion.li
                    key={line.key}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm text-muted-foreground leading-relaxed list-none pl-4"
                  >
                    <span className="inline-block w-2 h-2 rounded-full bg-primary mr-3" />
                    {trimmed.replace(/^[•\-\*]\s/, "").replace(/^\d+\.\s/, "")}
                  </motion.li>
                );
              }

              return (
                <motion.p
                  key={line.key}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-foreground leading-relaxed"
                >
                  {line.text}
                </motion.p>
              );
            })}
          </div>
        </motion.div>
      </CardContent>
    </Card>
  );
}
