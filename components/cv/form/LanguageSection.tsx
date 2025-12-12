"use client";

import { AnimatePresence } from "framer-motion";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import SectionHeader from "./SectionHeader";
import SectionCard from "./SectionCard";
import { CvLanguage } from "@/lib/types";

interface LanguageSectionProps {
  languages: CvLanguage[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, field: "name" | "level", value: string) => void;
}

export default function LanguageSection({
  languages,
  onAdd,
  onRemove,
  onUpdate,
}: LanguageSectionProps) {
  return (
    <div className="space-y-3">
      <SectionHeader
        title="Diller"
        addButtonLabel="Dil Ekle"
        onAdd={onAdd}
      />

      <AnimatePresence mode="popLayout">
        {languages.map((lang, idx) => (
          <SectionCard
            key={idx}
            index={idx}
            title="Dil"
            onRemove={() => onRemove(idx)}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor={`lang-name-${idx}`}>Dil *</Label>
                <Input
                  id={`lang-name-${idx}`}
                  value={lang.name}
                  onChange={(e) => onUpdate(idx, "name", e.target.value)}
                  placeholder="Örn: İngilizce"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`lang-level-${idx}`}>Seviye *</Label>
                <Input
                  id={`lang-level-${idx}`}
                  value={lang.level}
                  onChange={(e) => onUpdate(idx, "level", e.target.value)}
                  placeholder="Örn: İleri, Orta, Başlangıç"
                  required
                />
              </div>
            </div>
          </SectionCard>
        ))}
      </AnimatePresence>
    </div>
  );
}

