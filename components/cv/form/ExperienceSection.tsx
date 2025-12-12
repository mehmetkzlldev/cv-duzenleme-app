"use client";

import { AnimatePresence } from "framer-motion";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import SectionHeader from "./SectionHeader";
import SectionCard from "./SectionCard";
import { CvRequestData, CvExperience } from "@/lib/types";

interface ExperienceSectionProps {
  experiences: CvExperience[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, field: keyof CvExperience, value: string) => void;
}

export default function ExperienceSection({
  experiences,
  onAdd,
  onRemove,
  onUpdate,
}: ExperienceSectionProps) {
  return (
    <div className="space-y-3">
      <SectionHeader
        title="İş Deneyimi"
        addButtonLabel="Deneyim Ekle"
        onAdd={onAdd}
      />

      <AnimatePresence mode="popLayout">
        {experiences.map((exp, idx) => (
          <SectionCard
            key={idx}
            index={idx}
            title="Deneyim"
            onRemove={() => onRemove(idx)}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor={`exp-company-${idx}`}>Şirket *</Label>
                <Input
                  id={`exp-company-${idx}`}
                  value={exp.company}
                  onChange={(e) => onUpdate(idx, "company", e.target.value)}
                  placeholder="Şirket adı"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`exp-role-${idx}`}>Pozisyon *</Label>
                <Input
                  id={`exp-role-${idx}`}
                  value={exp.role}
                  onChange={(e) => onUpdate(idx, "role", e.target.value)}
                  placeholder="Pozisyon"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor={`exp-start-${idx}`}>Başlangıç *</Label>
                <Input
                  id={`exp-start-${idx}`}
                  type="month"
                  value={exp.startDate}
                  onChange={(e) => onUpdate(idx, "startDate", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`exp-end-${idx}`}>Bitiş</Label>
                <Input
                  id={`exp-end-${idx}`}
                  type="month"
                  value={exp.endDate || ""}
                  onChange={(e) => onUpdate(idx, "endDate", e.target.value)}
                  placeholder="Devam ediyorsa boş bırakın"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`exp-desc-${idx}`}>Açıklama *</Label>
              <Textarea
                id={`exp-desc-${idx}`}
                value={exp.description}
                onChange={(e) => onUpdate(idx, "description", e.target.value)}
                placeholder="Yaptığınız işler, sorumluluklar, başarılar..."
                rows={3}
                required
              />
            </div>
          </SectionCard>
        ))}
      </AnimatePresence>
    </div>
  );
}

