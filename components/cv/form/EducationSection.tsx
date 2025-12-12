"use client";

import { AnimatePresence } from "framer-motion";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import SectionHeader from "./SectionHeader";
import SectionCard from "./SectionCard";
import { CvEducation } from "@/lib/types";

interface EducationSectionProps {
  educations: CvEducation[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, field: keyof CvEducation, value: string) => void;
}

export default function EducationSection({
  educations,
  onAdd,
  onRemove,
  onUpdate,
}: EducationSectionProps) {
  return (
    <div className="space-y-3">
      <SectionHeader
        title="Eğitim"
        addButtonLabel="Eğitim Ekle"
        onAdd={onAdd}
        required
      />

      <AnimatePresence mode="popLayout">
        {educations.map((edu, idx) => (
          <SectionCard
            key={idx}
            index={idx}
            title="Eğitim"
            onRemove={() => onRemove(idx)}
            canRemove={educations.length > 1}
          >
            <div className="space-y-2">
              <Label htmlFor={`edu-school-${idx}`}>Okul *</Label>
              <Input
                id={`edu-school-${idx}`}
                value={edu.school}
                onChange={(e) => onUpdate(idx, "school", e.target.value)}
                placeholder="Üniversite/Lise adı"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`edu-department-${idx}`}>Bölüm *</Label>
              <Input
                id={`edu-department-${idx}`}
                value={edu.department}
                onChange={(e) => onUpdate(idx, "department", e.target.value)}
                placeholder="Bölüm/Fakülte"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor={`edu-start-${idx}`}>Başlangıç *</Label>
                <Input
                  id={`edu-start-${idx}`}
                  type="month"
                  value={edu.startDate}
                  onChange={(e) => onUpdate(idx, "startDate", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`edu-end-${idx}`}>Bitiş</Label>
                <Input
                  id={`edu-end-${idx}`}
                  type="month"
                  value={edu.endDate || ""}
                  onChange={(e) => onUpdate(idx, "endDate", e.target.value)}
                  placeholder="Devam ediyorsa boş bırakın"
                />
              </div>
            </div>
          </SectionCard>
        ))}
      </AnimatePresence>

      {educations.length === 0 && (
        <div className="text-sm text-muted-foreground text-center py-4 border border-dashed rounded-lg">
          En az bir eğitim bilgisi eklemelisiniz
        </div>
      )}
    </div>
  );
}

