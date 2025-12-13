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
  { number: 1, title: "Basic Information", description: "Personal details" },
  { number: 2, title: "Summary & Skills", description: "Professional summary and skills" },
  { number: 3, title: "Education", description: "Educational background" },
  { number: 4, title: "Experience", description: "Work experience" },
  { number: 5, title: "Languages & Notes", description: "Additional information" },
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

  // Session yoksa - Netflix-style sign-in prompt
  if (!session) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto text-center"
        >
          <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileText className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Sign In Required</h1>
          <p className="text-gray-400 mb-8">
            To save and manage your CVs, you need to sign in to your account.
            You can still create CVs without signing in, but they won't be saved.
          </p>
          <div className="space-y-4">
            <Link href="/login">
              <Button className="w-full bg-red-600 hover:bg-red-700 text-white py-3">
                <LogIn className="w-5 h-5 mr-2" />
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" className="w-full border-gray-600 text-white hover:bg-gray-800 py-3">
                <UserPlus className="w-5 h-5 mr-2" />
                Create Account
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="bg-black/80 backdrop-blur-sm border-b border-gray-800 py-4">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-red-600 font-bold text-2xl">
                CVFLIX
              </Link>
              <div className="hidden md:block">
                <span className="text-gray-400">•</span>
                <span className="text-gray-400 ml-4">Create Your CV</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" className="text-white hover:bg-gray-800">
                  My CVs
                </Button>
              </Link>
              <Link href="/">
                <Button variant="ghost" className="text-white hover:bg-gray-800">
                  Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Form Section */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {/* Progress Header */}
                <div className="bg-gray-900 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold">Create Your CV</h2>
                    <span className="text-red-600 font-semibold">
                      Step {currentStep} of {TOTAL_STEPS}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-800 rounded-full h-2 mb-4">
                    <motion.div
                      className="bg-red-600 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>

                  <p className="text-gray-400">
                    {STEPS[currentStep - 1].title} - {STEPS[currentStep - 1].description}
                  </p>
                </div>

                {/* Form Steps */}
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
                    className="bg-gray-900 rounded-lg p-6"
                  >
                    {currentStep === 1 && <Step1BasicInfo form={form} />}
                    {currentStep === 2 && <Step2SummarySkills form={form} />}
                    {currentStep === 3 && <Step3Education form={form} />}
                    {currentStep === 4 && <Step4Experience form={form} />}
                    {currentStep === 5 && <Step5LanguagesNotes form={form} />}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex justify-between items-center bg-gray-900 rounded-lg p-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={currentStep === 1}
                    className="border-gray-600 text-white hover:bg-gray-800 disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Previous
                  </Button>

                  <div className="flex gap-2">
                    {currentStep < TOTAL_STEPS ? (
                      <Button
                        type="button"
                        onClick={handleNext}
                        disabled={loading}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        Next
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        disabled={loading}
                        className="bg-red-600 hover:bg-red-700 text-white min-w-[120px]"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Creating...
                          </>
                        ) : (
                          <>
                            Create CV
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Preview Section */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="bg-gray-900 rounded-lg p-6 sticky top-24">
                  <CvPreviewHeader cvText={cvText} onDownloadTxt={handleDownload} />
                  <CvPreview cvText={cvText || ""} isLoading={loading} />
                </div>
              </motion.div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
