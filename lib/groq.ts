/**
 * Groq API Integration Module
 * 
 * ⚠️ GÜVENLİK UYARISI:
 * - API key'ler ASLA kod içinde hardcode edilmemelidir
 * - API key'ler sadece .env.local dosyasında saklanmalıdır
 * - .env.local dosyası .gitignore'a eklenmiş olmalıdır
 * - Production'da environment variables kullanın
 * 
 * Kurulum:
 * 1. .env.local dosyası oluşturun (proje root'unda)
 * 2. GROQ_API_KEY=your_api_key_here ekleyin
 * 3. Groq API key almak için: https://console.groq.com/
 */

import Groq from "groq-sdk";
import { CVGenerationRequest } from "./types";
import { generateCVPrompt } from "./cv-prompt";

// ⚠️ API key kontrolü - .env.local dosyasında GROQ_API_KEY tanımlı olmalı
if (!process.env.GROQ_API_KEY) {
  throw new Error(
    "GROQ_API_KEY is not set in environment variables. " +
    "Please create a .env.local file in the project root and add: GROQ_API_KEY=your_api_key_here"
  );
}

// Groq SDK instance - API key environment variable'dan alınır
// ⚠️ API key asla buraya direkt yazılmamalı!
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Groq API ile metin üretimi
 * 
 * @param prompt - AI'ya gönderilecek prompt metni
 * @returns AI'dan gelen yanıt metni (string)
 * @throws Error - API çağrısı başarısız olursa anlamlı hata mesajı
 * 
 * @example
 * ```ts
 * const response = await generateCvWithGroq("Create a professional CV for a senior developer");
 * console.log(response);
 * ```
 */
export async function generateCvWithGroq(prompt: string): Promise<string> {
  try {
    // API endpoint: https://api.groq.com/openai/v1/chat/completions
    // Groq SDK bu endpoint'i otomatik kullanır
    
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      // Güncel model: llama-3.3-70b-versatile (llama-3.1-70b-versatile decommissioned oldu)
      // Alternatif modeller: llama-3.1-8b-instant, mixtral-8x7b-32768, llama-3.3-8b-instant
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 4096,
    });

    const response = completion.choices[0]?.message?.content;
    
    if (!response) {
      throw new Error("Groq API'den yanıt alınamadı. Boş yanıt döndü.");
    }

    return response;
  } catch (error) {
    console.error("Groq API Error:", error);
    
    // Daha anlamlı hata mesajları
    if (error instanceof Error) {
      // API key hatası
      if (error.message.includes("401") || error.message.includes("authentication")) {
        throw new Error(
          "Groq API key geçersiz veya eksik. " +
          "Lütfen .env.local dosyasında GROQ_API_KEY değişkeninizi kontrol edin."
        );
      }
      // Rate limit hatası
      if (error.message.includes("429") || error.message.includes("rate limit")) {
        throw new Error("Groq API rate limit aşıldı. Lütfen bir süre sonra tekrar deneyin.");
      }
      // API hatası
      if (error.message.includes("500") || error.message.includes("server")) {
        throw new Error("Groq API sunucusu hatası. Lütfen daha sonra tekrar deneyin.");
      }
      
      throw new Error(`Groq API hatası: ${error.message}`);
    }
    
    throw new Error("Bilinmeyen bir hata oluştu. Lütfen tekrar deneyin.");
  }
}

/**
 * CV oluşturma için wrapper fonksiyon
 * Mevcut kod uyumluluğu için kullanılır
 * 
 * @param request - CV generation request objesi
 * @returns Parsed JSON CV data
 */
export async function generateCVWithGroq(request: CVGenerationRequest) {
  try {
    const prompt = generateCVPrompt(request);
    
    // System message ile JSON formatında CV üretimi
    const systemPrompt = 
      "You are a professional CV/Resume generator. " +
      "Generate well-structured, professional CVs in JSON format based on user requirements. " +
      "Always respond with valid JSON only.";

    const fullPrompt = `${systemPrompt}\n\nUser Request:\n${prompt}\n\nGenerate the CV in JSON format:`;

    const response = await generateCvWithGroq(fullPrompt);
    
    try {
      return JSON.parse(response);
    } catch (parseError) {
      throw new Error("AI yanıtı geçerli JSON formatında değil. Lütfen tekrar deneyin.");
    }
  } catch (error) {
    console.error("CV Generation Error:", error);
    throw error;
  }
}

