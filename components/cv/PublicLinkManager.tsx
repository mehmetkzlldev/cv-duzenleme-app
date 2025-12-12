"use client";

import { useState, useEffect } from "react";
import { Share2, Link2, Copy, Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface PublicLinkManagerProps {
  cvId: string;
  isPublic: boolean;
  publicId: string | null;
}

export default function PublicLinkManager({
  cvId,
  isPublic: initialIsPublic,
  publicId: initialPublicId,
}: PublicLinkManagerProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [publicId, setPublicId] = useState<string | null>(initialPublicId);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [publicUrl, setPublicUrl] = useState<string | null>(null);

  // Client-side'da URL'i oluştur
  useEffect(() => {
    if (typeof window !== "undefined" && publicId) {
      setPublicUrl(`${window.location.origin}/share/${publicId}`);
    } else {
      setPublicUrl(null);
    }
  }, [publicId]);

  const handleTogglePublic = async () => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/cv/${cvId}/public`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isPublic: !isPublic }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Paylaşım durumu güncellenirken hata oluştu");
      }

      setIsPublic(result.isPublic);
      setPublicId(result.publicId);

      toast({
        title: result.isPublic ? "Paylaşılabilir link oluşturuldu" : "Paylaşım kapatıldı",
        description: result.isPublic
          ? "CV'niz artık paylaşılabilir. Linki kopyalayarak paylaşabilirsiniz."
          : "CV'niz artık özel. Paylaşım linki devre dışı bırakıldı.",
        variant: "default",
      });

      router.refresh();
    } catch (error) {
      toast({
        title: "Hata",
        description: error instanceof Error ? error.message : "Bir hata oluştu",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = async () => {
    if (!publicUrl) return;

    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      toast({
        title: "Link kopyalandı",
        description: "Paylaşılabilir link panoya kopyalandı",
        variant: "default",
      });

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Kopyalama hatası",
        description: "Link kopyalanırken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="w-5 h-5" />
          Paylaşılabilir Link
        </CardTitle>
        <CardDescription>
          CV&apos;nizi herkesle paylaşmak için public link oluşturun
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isPublic && publicUrl ? (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium">Paylaşılabilir Link</label>
              <div className="flex gap-2">
                <Input value={publicUrl} readOnly className="font-mono text-sm" />
                <Button
                  onClick={handleCopyLink}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Kopyala
                    </>
                  )}
                </Button>
              </div>
            </div>
            <Button
              onClick={handleTogglePublic}
              disabled={isLoading}
              variant="destructive"
              size="sm"
              className="w-full gap-2"
            >
              <Lock className="w-4 h-4" />
              {isLoading ? "Kapatılıyor..." : "Paylaşımı Kapat"}
            </Button>
          </>
        ) : (
          <Button
            onClick={handleTogglePublic}
            disabled={isLoading}
            className="w-full gap-2"
          >
            <Link2 className="w-4 h-4" />
            {isLoading ? "Oluşturuluyor..." : "Paylaşılabilir Link Oluştur"}
          </Button>
        )}

        <p className="text-xs text-muted-foreground">
          Public link oluşturduğunuzda, CV&apos;niz login gerektirmeden görüntülenebilir hale gelir.
        </p>
      </CardContent>
    </Card>
  );
}

