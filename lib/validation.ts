import { z } from "zod";

// CV Form Validation Schema with Zod
// Multi-step form için adım bazlı validation'lar

// Experience validation
export const cvExperienceSchema = z.object({
  company: z.string().min(1, "Şirket adı gereklidir"),
  role: z.string().min(1, "Pozisyon gereklidir"),
  startDate: z.string().min(1, "Başlangıç tarihi gereklidir"),
  endDate: z.string().optional(),
  description: z.string().min(1, "Açıklama gereklidir"),
}).refine((data) => {
  // Eğer endDate varsa, startDate'den sonra olmalı
  if (data.endDate && data.endDate.trim() !== "") {
    return data.endDate >= data.startDate;
  }
  return true;
}, {
  message: "Bitiş tarihi başlangıç tarihinden önce olamaz",
  path: ["endDate"],
});

// Education validation
export const cvEducationSchema = z.object({
  school: z.string().min(1, "Okul adı gereklidir"),
  department: z.string().min(1, "Bölüm gereklidir"),
  startDate: z.string().min(1, "Başlangıç tarihi gereklidir"),
  endDate: z.string().optional(),
}).refine((data) => {
  // Eğer endDate varsa, startDate'den sonra olmalı
  if (data.endDate && data.endDate.trim() !== "") {
    return data.endDate >= data.startDate;
  }
  return true;
}, {
  message: "Bitiş tarihi başlangıç tarihinden önce olamaz",
  path: ["endDate"],
});

// Language validation
export const cvLanguageSchema = z.object({
  name: z.string().min(1, "Dil adı gereklidir"),
  level: z.string().min(1, "Seviye gereklidir"),
});

// Ana CV Form Schema
export const cvFormSchema = z.object({
  fullName: z.string().min(2, "Ad soyad en az 2 karakter olmalıdır").max(100, "Ad soyad çok uzun"),
  title: z.string().min(1, "Pozisyon/unvan gereklidir").max(100, "Pozisyon çok uzun"),
  summary: z.string().min(10, "Özet en az 10 karakter olmalıdır").max(1000, "Özet çok uzun"),
  skills: z.array(z.string()).min(1, "En az bir yetenek eklemelisiniz"),
  skillsInput: z.string().optional(), // Internal field for form input
  experience: z.array(cvExperienceSchema).default([]),
  education: z.array(cvEducationSchema).min(1, "En az bir eğitim bilgisi eklemelisiniz"),
  languages: z.array(cvLanguageSchema).default([]),
  language: z.enum(["tr", "en"], {
    required_error: "CV dili seçmelisiniz",
  }),
  style: z.enum(["corporate", "creative", "minimal", "startup"], {
    required_error: "CV stili seçmelisiniz",
  }),
  level: z.enum(["no-experience", "intern", "junior", "mid"], {
    required_error: "Kariyer seviyesi seçmelisiniz",
  }),
  targetRole: z.string().optional(),
  extraNotes: z.string().optional(),
});

// Type export for TypeScript
export type CvFormValues = z.infer<typeof cvFormSchema>;

// Adım bazlı validation schema'ları
export const step1Schema = cvFormSchema.pick({
  fullName: true,
  title: true,
  language: true,
  targetRole: true,
});

export const step2Schema = cvFormSchema.pick({
  summary: true,
  skills: true,
  style: true,
  level: true,
});

export const step3Schema = cvFormSchema.pick({
  education: true,
});

export const step4Schema = cvFormSchema.pick({
  experience: true,
});

export const step5Schema = cvFormSchema.pick({
  languages: true,
  extraNotes: true,
});

