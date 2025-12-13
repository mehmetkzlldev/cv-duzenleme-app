// CV Analiz API Route
// POST /api/score-cv
// CV metnini analiz eder ve skor + öneriler döner

import { NextRequest, NextResponse } from "next/server";
import { generateCvWithGroq } from "@/lib/groq";

export const dynamic = 'force-dynamic';

interface ScoreCvRequest {
  cvText: string;
  language: "tr" | "en";
}

/**
 * CV Analiz Prompt'u oluştur
 */
function buildScorePrompt(cvText: string, language: "tr" | "en"): string {
  const isTurkish = language === "tr";

  const systemPrompt = isTurkish
    ? `Sen bir profesyonel CV analiz uzmanısın. Verilen CV metnini analiz et ve şu kriterlere göre değerlendir:

1. Yapı ve Organizasyon (20 puan)
   - Bölümler mantıklı sırada mı?
   - Bilgiler net ve düzenli mi?
   - ATS (Applicant Tracking System) uyumlu mu?

2. İçerik Kalitesi (25 puan)
   - Özet/profil bölümü etkili mi?
   - Deneyimler somut sonuçlarla mı anlatılmış?
   - Metrikler ve sayısal veriler var mı?

3. Rol Uyumu (20 puan)
   - CV hedef pozisyona uygun mu?
   - İlgili yetenekler vurgulanmış mı?
   - Deneyimler hedef role göre sıralanmış mı?

4. Güçlü İfadeler (15 puan)
   - Action verb'ler kullanılmış mı?
   - Pasif cümleler yerine aktif ifadeler var mı?
   - Profesyonel dil kullanılmış mı?

5. Eksiklikler ve İyileştirme Potansiyeli (20 puan)
   - Hangi bölümler eksik veya zayıf?
   - Neler eklenebilir veya güçlendirilebilir?

SADECE geçerli JSON formatında yanıt ver. Format:
{
  "score": 0-100 arası sayı,
  "strengths": ["güçlü yön 1", "güçlü yön 2", ...],
  "suggestions": ["öneri 1", "öneri 2", ...]
}

ÖNEMLİ: 
- strengths en az 3, en fazla 6 madde olsun
- suggestions en az 3, en fazla 6 madde olsun
- Sadece JSON döndür, başka açıklama yapma
- JSON dışında hiçbir metin ekleme`

    : `You are a professional CV analysis expert. Analyze the given CV text and evaluate it according to these criteria:

1. Structure and Organization (20 points)
   - Are sections in a logical order?
   - Is information clear and organized?
   - Is it ATS (Applicant Tracking System) compatible?

2. Content Quality (25 points)
   - Is the summary/profile section effective?
   - Are experiences described with concrete results?
   - Are there metrics and numerical data?

3. Role Alignment (20 points)
   - Is the CV suitable for the target position?
   - Are relevant skills emphasized?
   - Are experiences ordered according to the target role?

4. Strong Expressions (15 points)
   - Are action verbs used?
   - Are there active expressions instead of passive sentences?
   - Is professional language used?

5. Gaps and Improvement Potential (20 points)
   - Which sections are missing or weak?
   - What can be added or strengthened?

ONLY respond in valid JSON format. Format:
{
  "score": number between 0-100,
  "strengths": ["strength 1", "strength 2", ...],
  "suggestions": ["suggestion 1", "suggestion 2", ...]
}

IMPORTANT:
- strengths should be at least 3, maximum 6 items
- suggestions should be at least 3, maximum 6 items
- Only return JSON, no other explanation
- Do not add any text outside JSON`;

  return `${systemPrompt}\n\nCV Metni:\n${cvText}\n\nAnaliz sonucunu JSON formatında döndür:`;
}

export async function POST(request: NextRequest) {
  try {
    const body: ScoreCvRequest = await request.json();

    // Validasyon
    if (!body.cvText || typeof body.cvText !== "string" || body.cvText.trim().length === 0) {
      return NextResponse.json(
        { error: "CV metni gereklidir ve boş olamaz" },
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
    const prompt = buildScorePrompt(body.cvText, body.language);

    // Groq API'ye istek at
    const groqResponse = await generateCvWithGroq(prompt);

    // JSON parse et
    let scoreResult;
    try {
      // Groq'dan gelen yanıt string olabilir, JSON parse etmeye çalış
      if (typeof groqResponse === "string") {
        // JSON bloğunu bul (code block içinde olabilir)
        const jsonMatch = groqResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          scoreResult = JSON.parse(jsonMatch[0]);
        } else {
          scoreResult = JSON.parse(groqResponse);
        }
      } else {
        scoreResult = groqResponse;
      }
    } catch (parseError) {
      // Development modda ham yanıtı logla
      if (process.env.NODE_ENV === "development") {
        console.error("Groq CV Analiz JSON Parse Hatası:");
        console.error("Ham yanıt:", groqResponse);
      }

      return NextResponse.json(
        {
          error: "CV analizi sırasında bir hata oluştu. Lütfen tekrar deneyin.",
        },
        { status: 500 }
      );
    }

    // Sonuç validasyonu
    if (
      !scoreResult ||
      typeof scoreResult.score !== "number" ||
      !Array.isArray(scoreResult.strengths) ||
      !Array.isArray(scoreResult.suggestions)
    ) {
      return NextResponse.json(
        {
          error: "CV analizi geçersiz format döndü. Lütfen tekrar deneyin.",
        },
        { status: 500 }
      );
    }

    // Skor aralığını kontrol et (0-100)
    const score = Math.max(0, Math.min(100, Math.round(scoreResult.score)));

    // Array'leri temizle ve sınırla
    const strengths = (scoreResult.strengths || [])
      .filter((s: any) => typeof s === "string" && s.trim().length > 0)
      .slice(0, 6)
      .map((s: string) => s.trim());

    const suggestions = (scoreResult.suggestions || [])
      .filter((s: any) => typeof s === "string" && s.trim().length > 0)
      .slice(0, 6)
      .map((s: string) => s.trim());

    // En az bir güçlü yön ve öneri olmalı
    if (strengths.length === 0 || suggestions.length === 0) {
      return NextResponse.json(
        {
          error: "CV analizi yetersiz sonuç döndü. Lütfen tekrar deneyin.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      score,
      strengths,
      suggestions,
    });
  } catch (error) {
    console.error("CV Analiz API Hatası:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "CV analizi sırasında bir hata oluştu. Lütfen tekrar deneyin.",
      },
      { status: 500 }
    );
  }
}

