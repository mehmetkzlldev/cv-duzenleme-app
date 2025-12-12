"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";

interface TagManagerProps {
  cvId: string;
  initialTags: string[];
}

export default function TagManager({ cvId, initialTags }: TagManagerProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [tags, setTags] = useState<string[]>(initialTags);
  const [newTag, setNewTag] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddTag = async () => {
    const trimmedTag = newTag.trim();

    if (!trimmedTag) {
      toast({
        title: "Geçersiz tag",
        description: "Tag boş olamaz",
        variant: "destructive",
      });
      return;
    }

    if (trimmedTag.length < 1 || trimmedTag.length > 30) {
      toast({
        title: "Geçersiz tag",
        description: "Tag 1-30 karakter arasında olmalıdır",
        variant: "destructive",
      });
      return;
    }

    if (tags.includes(trimmedTag)) {
      toast({
        title: "Tag zaten var",
        description: "Bu tag zaten eklenmiş",
        variant: "destructive",
      });
      return;
    }

    if (tags.length >= 10) {
      toast({
        title: "Maksimum tag sayısı",
        description: "En fazla 10 tag ekleyebilirsiniz",
        variant: "destructive",
      });
      return;
    }

    const newTags = [...tags, trimmedTag];
    setIsAdding(true);

    try {
      const response = await fetch(`/api/cv/${cvId}/tags`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tags: newTags }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Tag eklenirken hata oluştu");
      }

      setTags(newTags);
      setNewTag("");
      router.refresh();

      toast({
        title: "Tag eklendi",
        description: `"${trimmedTag}" tag'i başarıyla eklendi`,
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: error instanceof Error ? error.message : "Tag eklenirken bir hata oluştu",
        variant: "destructive",
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    const newTags = tags.filter((tag) => tag !== tagToRemove);

    try {
      const response = await fetch(`/api/cv/${cvId}/tags`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tags: newTags }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Tag kaldırılırken hata oluştu");
      }

      setTags(newTags);
      router.refresh();

      toast({
        title: "Tag kaldırıldı",
        description: `"${tagToRemove}" tag'i başarıyla kaldırıldı`,
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Hata",
        description: error instanceof Error ? error.message : "Tag kaldırılırken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-medium mb-2">Etiketler</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {tags.length === 0 ? (
            <p className="text-sm text-muted-foreground">Henüz etiket eklenmemiş</p>
          ) : (
            tags.map((tag, idx) => (
              <Badge key={idx} variant="secondary" className="gap-1 text-sm">
                {tag}
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 hover:text-destructive"
                  aria-label={`${tag} etiketini kaldır`}
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Yeni etiket ekle (örn: Frontend, Senior)"
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddTag();
            }
          }}
          maxLength={30}
          disabled={isAdding || tags.length >= 10}
          className="flex-1"
        />
        <Button
          onClick={handleAddTag}
          disabled={isAdding || tags.length >= 10 || !newTag.trim()}
          size="sm"
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Ekle
        </Button>
      </div>
      {tags.length >= 10 && (
        <p className="text-xs text-muted-foreground">
          Maksimum 10 etiket eklenebilir
        </p>
      )}
    </div>
  );
}

