"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DownloadPdfButtonProps } from "@/lib/types";

export default function DownloadPdfButton({ cvText }: DownloadPdfButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPdf = async () => {
    if (!cvText || cvText.trim().length === 0) {
      return;
    }

    setIsGenerating(true);

    try {
      const html2pdf = (await import("html2pdf.js")).default;

      const opt = {
        margin: [15, 15, 15, 15],
        filename: `CV_${new Date().getTime()}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait",
          compress: true,
        },
        pagebreak: { mode: ["avoid-all", "css", "legacy"] },
      };

      const element = document.createElement("div");
      element.innerHTML = formatCvToHtml(cvText);
      element.style.fontFamily = "Arial, Helvetica, sans-serif";
      element.style.fontSize = "11pt";
      element.style.lineHeight = "1.6";
      element.style.color = "#000";
      element.style.padding = "20px";
      element.style.maxWidth = "210mm";

      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      alert("PDF oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsGenerating(false);
    }
  };

  const formatCvToHtml = (text: string): string => {
    const lines = text.split("\n");
    let html = '<div style="font-family: Arial, sans-serif; line-height: 1.6;">';

    lines.forEach((line, index) => {
      const trimmed = line.trim();

      if (trimmed.length === 0) {
        html += "<br/>";
        return;
      }

      const isSectionHeader =
        /^[A-ZÇĞİÖŞÜ\s]+$/.test(trimmed) &&
        trimmed.length > 2 &&
        trimmed.length < 50 &&
        !trimmed.includes(":") &&
        !trimmed.includes("•") &&
        !trimmed.includes("-") &&
        index > 0;

      if (isSectionHeader) {
        html += `<h2 style="font-size: 16pt; font-weight: bold; margin-top: 20px; margin-bottom: 10px; color: #1e40af; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;">${escapeHtml(trimmed)}</h2>`;
        return;
      }

      if (trimmed.endsWith(":") && trimmed.length > 2) {
        html += `<h3 style="font-size: 13pt; font-weight: bold; margin-top: 15px; margin-bottom: 8px;">${escapeHtml(trimmed)}</h3>`;
        return;
      }

      if (/^[•\-\*]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed)) {
        const listItem = trimmed.replace(/^[•\-\*]\s/, "").replace(/^\d+\.\s/, "");
        html += `<p style="margin: 5px 0; padding-left: 20px; text-indent: -10px;">• ${escapeHtml(listItem)}</p>`;
        return;
      }

      html += `<p style="margin: 8px 0;">${escapeHtml(trimmed)}</p>`;
    });

    html += "</div>";
    return html;
  };

  const escapeHtml = (text: string): string => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };

  const isDisabled = !cvText || cvText.trim().length === 0 || isGenerating;

  return (
    <motion.div
      whileHover={!isDisabled ? { scale: 1.05 } : {}}
      whileTap={!isDisabled ? { scale: 0.95 } : {}}
    >
      <Button
        onClick={handleDownloadPdf}
        disabled={isDisabled}
        variant="outline"
        size="sm"
        className="gap-2 transition-all duration-200 hover:shadow-md hover:bg-primary hover:text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>PDF Oluşturuluyor...</span>
          </>
        ) : (
          <>
            <FileDown className="w-4 h-4" />
            <span>PDF İndir</span>
          </>
        )}
      </Button>
    </motion.div>
  );
}
