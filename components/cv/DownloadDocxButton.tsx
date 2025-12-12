"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DownloadDocxButtonProps {
  cvText: string;
  fileName?: string;
}

export default function DownloadDocxButton({
  cvText,
  fileName = "CV",
}: DownloadDocxButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadDocx = async () => {
    if (!cvText || cvText.trim().length === 0) {
      return;
    }

    setIsGenerating(true);

    try {
      // Dynamic import - sadece gerektiğinde yükle
      const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = await import("docx");
      const { saveAs } = await import("file-saver");

      // CV metnini parçalara ayır
      const lines = cvText.split("\n");
      const children: any[] = [];

      lines.forEach((line, index) => {
        const trimmed = line.trim();

        // Boş satır
        if (trimmed.length === 0) {
          children.push(
            new Paragraph({
              text: "",
              spacing: { after: 120 },
            })
          );
          return;
        }

        // Bölüm başlığı kontrolü (büyük harfler, kısa, başlık formatı)
        const isSectionHeader =
          /^[A-ZÇĞİÖŞÜ\s]+$/.test(trimmed) &&
          trimmed.length > 2 &&
          trimmed.length < 50 &&
          !trimmed.includes(":") &&
          !trimmed.includes("•") &&
          !trimmed.includes("-") &&
          index > 0;

        if (isSectionHeader) {
          children.push(
            new Paragraph({
              text: trimmed,
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
              alignment: AlignmentType.LEFT,
            })
          );
          return;
        }

        // Alt başlık (sonunda : olan)
        if (trimmed.endsWith(":") && trimmed.length > 2) {
          children.push(
            new Paragraph({
              text: trimmed,
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 300, after: 150 },
              alignment: AlignmentType.LEFT,
            })
          );
          return;
        }

        // Liste öğesi (• veya - ile başlayan)
        if (/^[•\-\*]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed)) {
          const listItem = trimmed.replace(/^[•\-\*]\s/, "").replace(/^\d+\.\s/, "");
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: "• ",
                  bold: true,
                }),
                new TextRun({
                  text: listItem,
                }),
              ],
              spacing: { before: 100, after: 100 },
              indent: { left: 400 },
            })
          );
          return;
        }

        // Normal paragraf
        children.push(
          new Paragraph({
            text: trimmed,
            spacing: { before: 100, after: 100 },
            alignment: AlignmentType.LEFT,
          })
        );
      });

      // DocX dokümanı oluştur
      const doc = new Document({
        sections: [
          {
            properties: {},
            children: children,
          },
        ],
      });

      // Dosyayı oluştur ve indir
      const blob = await Packer.toBlob(doc);
      const sanitizedFileName = fileName.replace(/[^a-z0-9]/gi, "_");
      saveAs(blob, `${sanitizedFileName}_${new Date().getTime()}.docx`);
    } catch (error) {
      console.error("DOCX generation error:", error);
      alert("DOCX oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsGenerating(false);
    }
  };

  const isDisabled = !cvText || cvText.trim().length === 0 || isGenerating;

  return (
    <motion.div
      whileHover={!isDisabled ? { scale: 1.05 } : {}}
      whileTap={!isDisabled ? { scale: 0.95 } : {}}
    >
      <Button
        onClick={handleDownloadDocx}
        disabled={isDisabled}
        variant="outline"
        size="sm"
        className="gap-2 transition-all duration-200 hover:shadow-md hover:bg-primary hover:text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>DOCX Oluşturuluyor...</span>
          </>
        ) : (
          <>
            <FileText className="w-4 h-4" />
            <span>DOCX İndir</span>
          </>
        )}
      </Button>
    </motion.div>
  );
}

