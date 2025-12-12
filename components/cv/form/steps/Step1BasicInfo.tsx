"use client";

import { UseFormReturn } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CvFormValues } from "@/lib/validation";

interface Step1BasicInfoProps {
  form: UseFormReturn<CvFormValues>;
}

export default function Step1BasicInfo({ form }: Step1BasicInfoProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Temel Bilgiler</h2>
        <p className="text-muted-foreground">
          CV&apos;niz için temel kişisel bilgilerinizi girin
        </p>
      </div>

      <FormField
        control={form.control}
        name="fullName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ad Soyad *</FormLabel>
            <FormControl>
              <Input placeholder="Örn: Ahmet Yılmaz" {...field} />
            </FormControl>
            <FormDescription>Tam adınızı girin</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Pozisyon / Unvan *</FormLabel>
            <FormControl>
              <Input placeholder="Örn: Frontend Developer" {...field} />
            </FormControl>
            <FormDescription>Mevcut veya hedef pozisyonunuz</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="language"
        render={({ field }) => (
          <FormItem>
            <FormLabel>CV Dili *</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="CV dilini seçin" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="tr">Türkçe</SelectItem>
                <SelectItem value="en">İngilizce</SelectItem>
              </SelectContent>
            </Select>
            <FormDescription>CV&apos;niz hangi dilde oluşturulacak?</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="targetRole"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Hedef Pozisyon (Opsiyonel)</FormLabel>
            <FormControl>
              <Input placeholder="Örn: Frontend Developer, Satış Uzmanı" {...field} value={field.value || ""} />
            </FormControl>
            <FormDescription>
              Belirli bir pozisyon için CV hazırlıyorsanız buraya yazın
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

