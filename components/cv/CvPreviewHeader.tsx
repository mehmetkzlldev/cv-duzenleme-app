"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import DownloadPdfButton from "./DownloadPdfButton";

interface CvPreviewHeaderProps {
  cvText: string | null;
  onDownloadTxt: () => void;
}

export default function CvPreviewHeader({
  cvText,
  onDownloadTxt,
}: CvPreviewHeaderProps) {
  return (
    <div className="flex justify-between items-center mb-2">
      <div>
        <h2 className="text-xl font-semibold">CV Önizleme</h2>
        <p className="text-sm text-muted-foreground">
          Oluşturulan CV'niz burada görünecek
        </p>
      </div>
      <div className="flex gap-2">
        {cvText && (
          <Button
            onClick={onDownloadTxt}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            TXT İndir
          </Button>
        )}
        <DownloadPdfButton cvText={cvText || ""} />
      </div>
    </div>
  );
}

