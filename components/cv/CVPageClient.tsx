"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, FileText, AlertCircle, Info, LogIn, UserPlus, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Form } from "@/components/ui/form";
import { CvRequestData } from "@/lib/types";
import { cvFormSchema, CvFormValues, step1Schema, step2Schema, step3Schema, step4Schema, step5Schema } from "@/lib/validation";
import { STORAGE_KEY, getInitialFormData } from "@/lib/constants";
import FormStepper from "@/components/cv/form/FormStepper";
import Step1BasicInfo from "@/components/cv/form/steps/Step1BasicInfo";
import Step2SummarySkills from "@/components/cv/form/steps/Step2SummarySkills";
import Step3Education from "@/components/cv/form/steps/Step3Education";
import Step4Experience from "@/components/cv/form/steps/Step4Experience";
import Step5LanguagesNotes from "@/components/cv/form/steps/Step5LanguagesNotes";
import CvPreview from "@/components/cv/CvPreview";
import CvPreviewHeader from "@/components/cv/CvPreviewHeader";
import type { Session } from "next-auth";

interface CVPageClientProps {
  session: Session | null;
}

const TOTAL_STEPS = 5;

const STEPS = [
  { number: 1, title: "Temel Bilgiler", description: "Kişisel bilgiler" },
  { number: 2, title: "Özet & Yetenekler", description: "Özet ve yetenekler" },
  { number: 3, title: "Eğitim", description: "Eğitim geçmişi" },
  { number: 4, title: "Deneyim", description: "İş deneyimi" },
  { number: 5, title: "Diller & Notlar", description: "Son adımlar" },
];

// Step animasyon variants
const stepVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
  }),
};

export default function CVPageClient({ session }: CVPageClientProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(0);
  const [loading, setLoading] = useState(false);
  const [cvText, setCvText] = useState<string | null>(null);
  const [cvId, setCvId] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const isInitialLoad = useRef(true);

  // React Hook Form setup
  const form = useForm<CvFormValues>({
    resolver: zodResolver(cvFormSchema),
    defaultValues: getInitialFormData(),
    mode: "onChange",
  });

  // localStorage'dan veri yükle
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsed = JSON.parse(savedData) as CvRequestData;
        
        // Form'a set et
        const formData: CvFormValues = {
          ...parsed,
          skillsInput: parsed.skills?.join(", ") || "",
        };
        
        // react-hook-form reset ile set et
        form.reset(formData);

        if (session) {
          toast({
            title: "Form verileriniz yüklendi",
            description: "Daha önce kaydedilen bilgileriniz geri getirildi.",
            variant: "default",
          });
        }
      }
    } catch (error) {
      // Silently handle localStorage errors
    } finally {
      isInitialLoad.current = false;
    }
  }, [form, toast, session]);

  // Form değişikliklerini localStorage'a kaydet
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isInitialLoad.current) return;

    const subscription = form.watch((data) => {
      try {
        // skillsInput'u skills array'ine çevir
        const { skillsInput, ...rest } = data as any;
        const skillsArray = skillsInput
          ? skillsInput
              .split(",")
              .map((s: string) => s.trim())
              .filter((s: string) => s.length > 0)
          : data.skills || [];
        
        const dataToSave: CvRequestData = {
          ...rest,
          skills: skillsArray,
        };
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      } catch (error) {
        // Silently handle localStorage errors
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);

  // Adım validation schema'ları
  const stepSchemas = [
    step1Schema,
    step2Schema,
    step3Schema,
    step4Schema,
    step5Schema,
  ];

  const validateCurrentStep = async (): Promise<boolean> => {
    const schema = stepSchemas[currentStep - 1];
    const formData = form.getValues();
    
    try {
      await schema.parseAsync(formData);
      return true;
    } catch (error) {
      // Hataları form'a set et
      if (error && typeof error === "object" && "errors" in error) {
        const zodError = error as any;
        zodError.errors?.forEach((err: any) => {
          const path = err.path.join(".");
          form.setError(path as any, { message: err.message });
        });
      }
      return false;
    }
  };

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (!isValid) {
      toast({
        title: "Form hatası",
        description: "Lütfen tüm zorunlu alanları doldurun.",
        variant: "destructive",
      });
      return;
    }

    if (currentStep < TOTAL_STEPS) {
      setDirection(1);
      setCurrentStep(currentStep + 1);
      // Yeni adıma scroll et
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const onSubmit = async (data: CvFormValues) => {
    setLoading(true);
    setCvText(null);
    setCvId(null);

    try {
      // skillsInput'u skills array'ine çevir
      const { skillsInput, ...rest } = data as any;
      const skillsArray = skillsInput
        ? skillsInput
            .split(",")
            .map((s: string) => s.trim())
            .filter((s: string) => s.length > 0)
        : data.skills || [];

      // TargetRole boşsa title'dan tahmin et
      const inferredTargetRole = data.targetRole?.trim() || data.title || "";

      const requestData: CvRequestData = {
        ...rest,
        skills: skillsArray,
        targetRole: inferredTargetRole,
      };

      const response = await fetch("/api/generate-cv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "CV oluşturulurken hata oluştu");
      }

      if (!result.cvText) {
        throw new Error("CV metni alınamadı");
      }

      setCvText(result.cvText);

      if (result.cvId) {
        setCvId(result.cvId);
      }

      // Toast mesajı
      if (result.cvId) {
        toast({
          title: "CV başarıyla oluşturuldu ve kaydedildi ✅",
          description: "CV'niz hazır ve hesabınıza kaydedildi! Dashboard'dan görüntüleyebilirsiniz.",
          variant: "default",
        });
      } else {
        toast({
          title: "CV başarıyla oluşturuldu ✅",
          description: result.message || "CV'niz hazır! Kaydetmek için giriş yapabilirsiniz.",
          variant: "default",
        });
      }

      // Preview'e scroll et
      setTimeout(() => {
        previewRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        previewRef.current?.classList.add("ring-2", "ring-primary", "ring-offset-2");
        setTimeout(() => {
          previewRef.current?.classList.remove("ring-2", "ring-primary", "ring-offset-2");
        }, 2000);
      }, 100);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "CV oluşturulurken beklenmeyen bir hata oluştu";

      toast({
        title: "CV oluşturulamadı",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!cvText) return;

    const blob = new Blob([cvText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const fileName = form.getValues("fullName")
      ? `${form.getValues("fullName").replace(/\s+/g, "_")}_CV.txt`
      : "CV.txt";
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Session yoksa - bilgi kartı göster
  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 md:py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  CV Oluştur
                </h1>
                <p className="text-muted-foreground">
                  Bilgilerinizi doldurun, profesyonel CV'nizi oluşturun
                </p>
              </div>
              <Link href="/">
                <Button variant="outline" size="sm">
                  Ana Sayfa
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="shadow-lg border-2 border-primary/20">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full w-20 h-20 flex items-center justify-center">
                  <FileText className="w-10 h-10 text-white" />
                </div>
                <CardTitle className="text-2xl md:text-3xl mb-2">
                  CV&apos;lerini Kaydetmek İçin Giriş Yap
                </CardTitle>
                <CardDescription className="text-base">
                  CV&apos;lerini kaydetmek ve yeniden görüntülemek için giriş yapmalısın.
                  <br />
                  Giriş yapmadan da CV oluşturabilirsin, ancak kaydetmek için hesap gereklidir.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Link href="/login" className="block">
                    <Button
                      className="w-full h-auto py-6 flex flex-col gap-2 group"
                      size="lg"
                    >
                      <LogIn className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                      <div>
                        <div className="font-semibold">Giriş Yap</div>
                        <div className="text-xs font-normal opacity-90">
                          Mevcut hesabına giriş yap
                        </div>
                      </div>
                    </Button>
                  </Link>
                  <Link href="/register" className="block">
                    <Button
                      className="w-full h-auto py-6 flex flex-col gap-2 group"
                      variant="outline"
                      size="lg"
                    >
                      <UserPlus className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <div>
                        <div className="font-semibold">Kayıt Ol</div>
                        <div className="text-xs font-normal opacity-90">
                          Yeni hesap oluştur
                        </div>
                      </div>
                    </Button>
                  </Link>
                </div>

                <div className="pt-4 border-t">
                  <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800 dark:text-blue-200">
                      <p className="font-medium mb-1">Giriş yapmadan devam edebilirsin</p>
                      <p>
                        Ancak CV&apos;lerin kaydedilmeyecek ve daha sonra erişemeyeceksin.
                        Tam özelliklere erişmek için lütfen giriş yap veya kayıt ol.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  // Session varsa - multi-step form göster
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 md:py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                CV Oluştur
              </h1>
              <p className="text-muted-foreground">
                Adım adım bilgilerinizi girin, profesyonel CV'nizi oluşturun
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  Dashboard
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" size="sm">
                  Ana Sayfa
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
              {/* Form Sidebar */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:col-span-2"
              >
                <Card className="shadow-lg">
                  <CardHeader>
                    <CardTitle>CV Bilgileri</CardTitle>
                    <CardDescription>
                      Adım {currentStep}/{TOTAL_STEPS} - {STEPS[currentStep - 1].title}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* Stepper */}
                    <FormStepper
                      currentStep={currentStep}
                      totalSteps={TOTAL_STEPS}
                      steps={STEPS}
                    />

                    {/* Info Message */}
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-6 p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3"
                    >
                      <Info className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-green-800 dark:text-green-200">
                        <strong>Otomatik kayıt:</strong> Form verilerin tarayıcında saklanır ve istediğin zaman geri dönebilirsin.
                      </p>
                    </motion.div>

                    {/* Step Content */}
                    <div className="relative min-h-[400px]">
                      <AnimatePresence mode="wait" custom={direction}>
                        <motion.div
                          key={currentStep}
                          custom={direction}
                          variants={stepVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{
                            x: { type: "spring", stiffness: 300, damping: 30 },
                            opacity: { duration: 0.2 },
                          }}
                        >
                          {currentStep === 1 && <Step1BasicInfo form={form} />}
                          {currentStep === 2 && <Step2SummarySkills form={form} />}
                          {currentStep === 3 && <Step3Education form={form} />}
                          {currentStep === 4 && <Step4Experience form={form} />}
                          {currentStep === 5 && <Step5LanguagesNotes form={form} />}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-between mt-8 pt-6 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrevious}
                        disabled={currentStep === 1 || loading}
                        className="gap-2"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Geri
                      </Button>

                      {currentStep < TOTAL_STEPS ? (
                        <Button
                          type="button"
                          onClick={handleNext}
                          disabled={loading}
                          className="gap-2"
                        >
                          İleri
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      ) : (
                        <Button
                          type="submit"
                          disabled={loading}
                          size="lg"
                          className="gap-2"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              CV Oluşturuluyor...
                            </>
                          ) : (
                            <>
                              <FileText className="w-5 h-5" />
                              CV Oluştur ve Kaydet
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Preview Sidebar */}
              <motion.div
                ref={previewRef}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:sticky lg:top-8 lg:h-fit transition-all duration-500"
              >
                <div className="space-y-4">
                  <CvPreviewHeader cvText={cvText} onDownloadTxt={handleDownload} />
                  <CvPreview cvText={cvText || ""} isLoading={loading} />

                  {/* CV kaydedildiyse Dashboard linki */}
                  {cvId && cvText && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4"
                    >
                      <Card className="border-green-200 bg-green-50 dark:bg-green-950">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-green-800 dark:text-green-200">
                                ✅ CV kaydedildi!
                              </p>
                              <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                                Dashboard&apos;dan tüm CV&apos;lerini görüntüleyebilirsin.
                              </p>
                            </div>
                            <Link href="/dashboard">
                              <Button size="sm" variant="outline" className="gap-2">
                                Dashboard&apos;a Git
                                <ArrowRight className="w-4 h-4" />
                              </Button>
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
