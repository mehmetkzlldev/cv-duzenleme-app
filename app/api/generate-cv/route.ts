import { NextRequest, NextResponse } from "next/server";
import { generateCvWithGroq } from "@/lib/groq";
import { buildCvPrompt } from "@/lib/cv-prompt";
import { CvRequestData } from "@/lib/types";
import { getAuthSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

/**
 * CV Generation API Route
 * 
 * POST /api/generate-cv
 * 
 * Request Body:
 * - fullName: string
 * - title: string
 * - summary: string
 * - skills: string[]
 * - experience: Array<{ company, role, startDate, endDate?, description }>
 * - education: Array<{ school, department, startDate, endDate? }>
 * - languages: Array<{ name, level }>
 * - language: "tr" | "en"
 * - extraNotes?: string (optional)
 * 
 * Response (Success):
 * - Session varsa: { cvText: string, cvId: string, saved: true }
 * - Session yoksa: { cvText: string, saved: false, message?: string }
 * 
 * Response (Error):
 * - 400: { error: string, details?: string }
 * - 401: { error: string, message: string } (opsiyonel - session yoksa kaydetmez ama cvText döner)
 * - 500: { error: string, message?: string }
 */
export async function POST(request: NextRequest) {
  try {
    // Session kontrolü
    const session = await getAuthSession();

    // Request body'yi parse et
    let body: CvRequestData;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        {
          error: "Geçersiz JSON formatı",
          details: "Request body geçerli bir JSON formatında değil.",
        },
        { status: 400 }
      );
    }

    // Zorunlu alanları validate et
    const validationErrors: string[] = [];

    if (!body.fullName || typeof body.fullName !== "string" || body.fullName.trim().length === 0) {
      validationErrors.push("fullName alanı zorunludur ve boş olamaz");
    }

    if (!body.title || typeof body.title !== "string" || body.title.trim().length === 0) {
      validationErrors.push("title alanı zorunludur ve boş olamaz");
    }

    if (!body.summary || typeof body.summary !== "string" || body.summary.trim().length === 0) {
      validationErrors.push("summary alanı zorunludur ve boş olamaz");
    }

    if (!Array.isArray(body.skills) || body.skills.length === 0) {
      validationErrors.push("skills alanı zorunludur ve en az bir yetenek içermelidir");
    }

    if (!Array.isArray(body.experience)) {
      validationErrors.push("experience alanı bir array olmalıdır");
    } else {
      body.experience.forEach((exp, idx) => {
        if (!exp.company || !exp.role || !exp.startDate || !exp.description) {
          validationErrors.push(`experience[${idx}] eksik zorunlu alanlar içeriyor (company, role, startDate, description)`);
        }
      });
    }

    if (!Array.isArray(body.education) || body.education.length === 0) {
      validationErrors.push("education alanı zorunludur ve en az bir eğitim kaydı içermelidir");
    } else {
      body.education.forEach((edu, idx) => {
        if (!edu.school || !edu.department || !edu.startDate) {
          validationErrors.push(`education[${idx}] eksik zorunlu alanlar içeriyor (school, department, startDate)`);
        }
      });
    }

    if (!Array.isArray(body.languages)) {
      validationErrors.push("languages alanı bir array olmalıdır");
    } else {
      body.languages.forEach((lang, idx) => {
        if (!lang.name || !lang.level) {
          validationErrors.push(`languages[${idx}] eksik zorunlu alanlar içeriyor (name, level)`);
        }
      });
    }

    if (!body.language || (body.language !== "tr" && body.language !== "en")) {
      validationErrors.push('language alanı "tr" veya "en" olmalıdır');
    }

    // Style validation
    const validStyles = ["corporate", "creative", "minimal", "startup"];
    if (!body.style || !validStyles.includes(body.style)) {
      // Eğer geçersiz bir style gelirse, varsayılan olarak corporate kullan
      body.style = "corporate";
    }

    // Level validation
    const validLevels = ["no-experience", "intern", "junior", "mid"];
    if (!body.level || !validLevels.includes(body.level)) {
      // Eğer geçersiz bir level gelirse, varsayılan olarak junior kullan
      body.level = "junior";
    }

    // TargetRole validation (opsiyonel ama string olmalı)
    if (body.targetRole !== undefined && typeof body.targetRole !== "string") {
      validationErrors.push("targetRole alanı string olmalıdır");
    } else if (!body.targetRole || body.targetRole.trim().length === 0) {
      // Boşsa title'dan tahmin etmeye çalış
      body.targetRole = body.title || "";
    }

    // Validation hataları varsa döndür
    if (validationErrors.length > 0) {
      return NextResponse.json(
        {
          error: "Validation hatası",
          details: validationErrors.join("; "),
          validationErrors,
        },
        { status: 400 }
      );
    }

    // Prompt oluştur
    const prompt = buildCvPrompt(body);

    // Groq API'den CV metnini al
    let cvText: string;
    try {
      cvText = await generateCvWithGroq(prompt);
    } catch (groqError) {
      // Groq API hatası - detaylı hata yönetimi
      console.error("Groq API Error:", {
        error: groqError,
        message: groqError instanceof Error ? groqError.message : "Unknown error",
        stack: groqError instanceof Error ? groqError.stack : undefined,
      });
      
      let errorMessage = "CV oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.";
      let statusCode = 500;

      if (groqError instanceof Error) {
        // API key hatası
        if (groqError.message.includes("401") || groqError.message.includes("authentication")) {
          errorMessage = "API kimlik doğrulama hatası. Lütfen daha sonra tekrar deneyin.";
          statusCode = 500; // Kullanıcıya 500 dön, detay verme
        }
        // Rate limit hatası
        else if (groqError.message.includes("429") || groqError.message.includes("rate limit")) {
          errorMessage = "Çok fazla istek yapıldı. Lütfen bir süre sonra tekrar deneyin.";
          statusCode = 429;
        }
        // Model hatası
        else if (groqError.message.includes("400") || groqError.message.includes("model")) {
          errorMessage = "CV oluşturma modeli hatası. Lütfen tekrar deneyin.";
          statusCode = 500;
        }
        // Network hatası
        else if (groqError.message.includes("network") || groqError.message.includes("fetch")) {
          errorMessage = "Bağlantı hatası. İnternet bağlantınızı kontrol edin ve tekrar deneyin.";
          statusCode = 503;
        }
        else {
          errorMessage = groqError.message;
        }
      }
      
      return NextResponse.json(
        {
          error: "CV oluşturma hatası",
          message: errorMessage,
        },
        { status: statusCode }
      );
    }

    // Session varsa veritabanına kaydet
    if (session?.user?.id) {
      try {
        const cv = await prisma.cv.create({
          data: {
            userId: session.user.id,
            title: body.title,
            rawData: JSON.stringify(body), // Form verilerini JSON string olarak kaydet
            generatedText: cvText.trim(),
            // Yeni alanları ekle
            tags: "[]", // Başlangıçta boş tag listesi
            isFavorite: false,
            language: body.language || "tr",
            style: body.style || "corporate",
            level: body.level || "junior",
            targetRole: body.targetRole || null,
          },
          select: {
            id: true,
            title: true,
            createdAt: true,
          },
        });

        // Başarılı yanıt - CV kaydedildi
        return NextResponse.json(
          {
            cvText: cvText.trim(),
            cvId: cv.id,
            saved: true,
          },
          { status: 200 }
        );
      } catch (dbError) {
        // Veritabanı hatası - CV metni üretildi ama kaydedilemedi
        console.error("Database error while saving CV:", dbError);
        
        return NextResponse.json(
          {
            cvText: cvText.trim(),
            saved: false,
            message: "CV başarıyla oluşturuldu. Kaydetmek için giriş yapmalısınız.",
          },
          { status: 200 }
        );
      }
    }

    // Session yoksa sadece CV metnini döndür (kaydetmeden)
    return NextResponse.json(
      {
        cvText: cvText.trim(),
        saved: false,
        message: "CV oluşturuldu. Kaydetmek için giriş yapmalısınız.",
      },
      { status: 200 }
    );

  } catch (error) {
    // Beklenmeyen hatalar
    console.error("Unexpected error in CV generation:", error);
    
    return NextResponse.json(
      {
        error: "CV oluşturma sırasında beklenmeyen bir hata oluştu",
        message: error instanceof Error ? error.message : "Bilinmeyen hata",
      },
      { status: 500 }
    );
  }
}
