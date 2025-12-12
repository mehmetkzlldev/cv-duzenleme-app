"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
import DownloadPdfButton from "./DownloadPdfButton";

// Dynamic import - sadece gerektiğinde yükle (bundle size optimizasyonu)
const DownloadDocxButton = dynamic(() => import("./DownloadDocxButton"), {
  ssr: false,
});

interface DownloadButtonsProps {
  cvText: string;
  title: string;
}

export default function DownloadButtons({ cvText, title }: DownloadButtonsProps) {
  const handleDownloadTxt = () => {
    const blob = new Blob([cvText], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/\s+/g, "_")}_CV.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isDisabled = !cvText || cvText.trim().length === 0;

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleDownloadTxt}
        disabled={isDisabled}
        className="gap-2"
      >
        <Download className="w-4 h-4" />
        TXT
      </Button>
      <DownloadPdfButton cvText={cvText} />
      <DownloadDocxButton cvText={cvText} fileName={title} />
    </div>
  );
}

