"use client";

import { UseFormReturn, useFieldArray } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { CvFormValues } from "@/lib/validation";

interface Step2SummarySkillsProps {
  form: UseFormReturn<CvFormValues>;
}

export default function Step2SummarySkills({ form }: Step2SummarySkillsProps) {
  const skillsInput = form.watch("skillsInput") || "";
  
  const handleSkillsChange = (value: string) => {
    const skillsArray = value
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    form.setValue("skills", skillsArray, { shouldValidate: true });
  };

  const removeSkill = (index: number) => {
    const currentSkills = form.getValues("skills");
    const newSkills = currentSkills.filter((_, i) => i !== index);
    form.setValue("skills", newSkills, { shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Özet ve Yetenekler</h2>
        <p className="text-muted-foreground">
          Kendiniz hakkında özet bilgi ve yeteneklerinizi ekleyin
        </p>
      </div>

      <FormField
        control={form.control}
        name="summary"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Özet *</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Kendiniz hakkında kısa bir özet yazın (en az 10 karakter)..."
                rows={4}
                {...field}
              />
            </FormControl>
            <FormDescription>
              Kısa bir profesyonel özet (2-3 cümle)
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="skills"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yetenekler *</FormLabel>
            <FormControl>
              <Input
                placeholder="Örn: React, TypeScript, Node.js (virgülle ayırın)"
                value={skillsInput}
                onChange={(e) => {
                  const value = e.target.value;
                  form.setValue("skillsInput", value);
                  handleSkillsChange(value);
                }}
              />
            </FormControl>
            <FormDescription>
              Yeteneklerinizi virgülle ayırarak girin
            </FormDescription>
            {field.value && field.value.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {field.value.map((skill, idx) => (
                  <Badge key={idx} variant="secondary" className="gap-1">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(idx)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="style"
          render={({ field }) => (
            <FormItem>
              <FormLabel>CV Stili *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="CV stilini seçin" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="corporate">Kurumsal (Resmi, Sade)</SelectItem>
                  <SelectItem value="creative">Yaratıcı (Özgün, Dinamik)</SelectItem>
                  <SelectItem value="minimal">Minimal (Kısa, Net)</SelectItem>
                  <SelectItem value="startup">Startup (Esnek, Impact Odaklı)</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>CV&apos;nin genel üslubu</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="level"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kariyer Seviyesi *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Kariyer seviyenizi seçin" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="no-experience">Deneyimsiz (Öğrenci/Yeni Mezun)</SelectItem>
                  <SelectItem value="intern">Stajyer</SelectItem>
                  <SelectItem value="junior">Junior (1-3 yıl)</SelectItem>
                  <SelectItem value="mid">Mid-Level (3+ yıl)</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>Kariyer seviyeniz</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}

