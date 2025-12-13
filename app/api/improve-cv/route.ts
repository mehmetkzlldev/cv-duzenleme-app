// CV İyileştirme API Route
// POST /api/improve-cv
// Mevcut CV metnini önerilere göre revize eder

import { NextRequest, NextResponse } from "next/server";
import { generateCvWithGroq } from "@/lib/groq";

export const dynamic = 'force-dynamic';

interface ImproveCvRequest {
  cvText: string;
  suggestions: string[];
  language: "tr" | "en";
}

/**
 * CV İyileştirme Prompt'u oluştur
 */
function buildImprovePrompt(
  cvText: string,
  suggestions: string[],
  language: "tr" | "en"
): string {
  const isTurkish = language === "tr";

  const systemPrompt = isTurkish
    ? `Sen bir profesyonel CV iyileştirme uzmanısın. Verilen CV metnini, sağlanan iyileştirme önerilerine göre revize et.

ÖNEMLİ KURALLAR:
1. Kullanıcının gerçek deneyimlerini, eğitimini veya bilgilerini ASLA uydurma veya ekleme
2. Sadece mevcut içeriği daha iyi ifade et, yapıyı iyileştir ve önerilere göre vurguları güçlendir
3. Önerileri dikkate al ama kullanıcının olmayan deneyimler ekleme
4. Action verb'ler kullan, pasif cümlelerden kaçın
5. Somut sonuçlar ve metrikler varsa vurgula, yoksa ekleme
6. ATS uyumluluğunu koru
7. Orijinal CV'nin tüm önemli bilgilerini koru

Revize edilmiş CV metnini düz metin olarak döndür (JSON değil, sadece CV metni).`
    : `You are a professional CV improvement expert. Revise the given CV text according to the provided improvement suggestions.

IMPORTANT RULES:
1. NEVER fabricate or add user's real experiences, education, or information
2. Only express existing content better, improve structure, and strengthen emphasis according to suggestions
3. Consider suggestions but do not add experiences the user doesn't have
4. Use action verbs, avoid passive sentences
5. Emphasize concrete results and metrics if they exist, don't add if they don't
6. Maintain ATS compatibility
7. Preserve all important information from the original CV

Return the revised CV text as plain text (not JSON, just the CV text).`;

  const suggestionsText = suggestions
    .map((s, i) => `${i + 1}. ${s}`)
    .join("\n");

  return `${systemPrompt}

İYİLEŞTİRME ÖNERİLERİ:
${suggestionsText}

ORİJİNAL CV METNİ:
${cvText}

Revize edilmiş CV metnini döndür:`;
}

export async function POST(request: NextRequest) {
  try {
    const body: ImproveCvRequest = await request.json();

    // Validasyon
    if (!body.cvText || typeof body.cvText !== "string" || body.cvText.trim().length === 0) {
      return NextResponse.json(
        { error: "CV metni gereklidir ve boş olamaz" },
        { status: 400 }
      );
    }

    if (
      !body.suggestions ||
      !Array.isArray(body.suggestions) ||
      body.suggestions.length === 0
    ) {
      return NextResponse.json(
        { error: "En az bir iyileştirme önerisi gereklidir" },
        { status: 400 }
      );
    }

    if (!body.language || (body.language !== "tr" && body.language !== "en")) {
      return NextResponse.json(
        { error: "Geçerli bir dil seçmelisiniz (tr veya en)" },
        { status: 400 }
      );
    }

    // Prompt oluştur
    const prompt = buildImprovePrompt(body.cvText, body.suggestions, body.language);

    // Groq API'ye istek at
    const improvedCvText = await generateCvWithGroq(prompt);

    if (!improvedCvText || improvedCvText.trim().length === 0) {
      return NextResponse.json(
        { error: "CV iyileştirme başarısız oldu. Lütfen tekrar deneyin." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      improvedCvText: improvedCvText.trim(),
    });
  } catch (error) {
    console.error("CV İyileştirme API Hatası:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "CV iyileştirme sırasında bir hata oluştu. Lütfen tekrar deneyin.",
      },
      { status: 500 }
    );
  }
}

