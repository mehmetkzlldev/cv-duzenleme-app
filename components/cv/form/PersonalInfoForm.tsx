"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CvRequestData } from "@/lib/types";

interface PersonalInfoFormProps {
  formData: CvRequestData;
  skillsInput: string;
  onFormDataChange: (data: Partial<CvRequestData>) => void;
  onSkillsInputChange: (value: string) => void;
}

export default function PersonalInfoForm({
  formData,
  skillsInput,
  onFormDataChange,
  onSkillsInputChange,
}: PersonalInfoFormProps) {
  const handleSkillsChange = (value: string) => {
    onSkillsInputChange(value);
    const skillsArray = value
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    onFormDataChange({ skills: skillsArray });
  };

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="fullName">Ad Soyad *</Label>
        <Input
          id="fullName"
          value={formData.fullName}
          onChange={(e) => onFormDataChange({ fullName: e.target.value })}
          placeholder="Örn: Ahmet Yılmaz"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Pozisyon / Unvan *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => onFormDataChange({ title: e.target.value })}
          placeholder="Örn: Frontend Developer"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">Özet *</Label>
        <Textarea
          id="summary"
          value={formData.summary}
          onChange={(e) => onFormDataChange({ summary: e.target.value })}
          placeholder="Kendiniz hakkında kısa bir özet yazın..."
          rows={4}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skills">Yetenekler *</Label>
        <Input
          id="skills"
          value={skillsInput}
          onChange={(e) => handleSkillsChange(e.target.value)}
          placeholder="Örn: React, TypeScript, Node.js (virgülle ayırın)"
          required
        />
        {formData.skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.skills.map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-md"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="language">CV Dili *</Label>
        <Select
          value={formData.language}
          onValueChange={(value: "tr" | "en") =>
            onFormDataChange({ language: value })
          }
        >
          <SelectTrigger id="language">
            <SelectValue placeholder="CV dilini seçin" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tr">Türkçe</SelectItem>
            <SelectItem value="en">İngilizce</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="style">CV Stili *</Label>
        <Select
          value={formData.style}
          onValueChange={(value: "corporate" | "creative" | "minimal" | "startup") =>
            onFormDataChange({ style: value })
          }
        >
          <SelectTrigger id="style">
            <SelectValue placeholder="CV stilini seçin" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="corporate">Kurumsal (Resmi, Sade)</SelectItem>
            <SelectItem value="creative">Yaratıcı (Özgün, Dinamik)</SelectItem>
            <SelectItem value="minimal">Minimal (Kısa, Net)</SelectItem>
            <SelectItem value="startup">Startup (Esnek, Impact Odaklı)</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          CV&apos;nin genel üslubunu ve tonunu belirler
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="level">Kariyer Seviyesi *</Label>
        <Select
          value={formData.level}
          onValueChange={(value: "no-experience" | "intern" | "junior" | "mid") =>
            onFormDataChange({ level: value })
          }
        >
          <SelectTrigger id="level">
            <SelectValue placeholder="Kariyer seviyenizi seçin" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="no-experience">Deneyimsiz (Öğrenci/Yeni Mezun)</SelectItem>
            <SelectItem value="intern">Stajyer</SelectItem>
            <SelectItem value="junior">Junior (1-3 yıl)</SelectItem>
            <SelectItem value="mid">Mid-Level (3+ yıl)</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          CV içeriğinin hangi seviyeye göre şekilleneceğini belirler
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="targetRole">Hedef Pozisyon</Label>
        <Input
          id="targetRole"
          value={formData.targetRole || ""}
          onChange={(e) => onFormDataChange({ targetRole: e.target.value })}
          placeholder="Örn: Frontend Developer, Satış Uzmanı (boş bırakılabilir)"
        />
        <p className="text-xs text-muted-foreground">
          CV&apos;nizin hangi pozisyona özel olacağını belirtin (opsiyonel)
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="extraNotes">Ek Notlar (Opsiyonel)</Label>
        <Textarea
          id="extraNotes"
          value={formData.extraNotes || ""}
          onChange={(e) => onFormDataChange({ extraNotes: e.target.value })}
          placeholder="CV'de belirtmek istediğiniz ek bilgiler..."
          rows={3}
        />
      </div>
    </>
  );
}

