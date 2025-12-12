import { CVGenerationRequest, CvRequestData } from "./types";

/**
 * Yeni CV oluşturma için detaylı prompt builder
 * Kullanıcı verilerini Groq'a gönderilecek profesyonel prompt'a dönüştürür
 * 
 * Yeni özellikler:
 * - style: CV stili (corporate, creative, minimal, startup)
 * - level: Kullanıcı seviyesi (no-experience, intern, junior, mid)
 * - targetRole: Hedef pozisyon/rol
 */
export function buildCvPrompt(data: CvRequestData): string {
  const { 
    fullName, 
    title, 
    summary, 
    skills, 
    experience, 
    education, 
    languages, 
    language, 
    style,
    level,
    targetRole,
    extraNotes 
  } = data;
  
  const isTurkish = language === "tr";
  
  // Style'a göre üslup talimatları
  const styleInstructions = (() => {
    if (style === "corporate") {
      return isTurkish
        ? "Kurumsal ve resmi bir üslup kullan. Sade, profesyonel ve geleneksel bir format. ATS uyumluluğuna özellikle dikkat et. Karmaşık tasarım öğeleri kullanma."
        : "Use a corporate and formal tone. Simple, professional and traditional format. Pay special attention to ATS compatibility. Do not use complex design elements.";
    } else if (style === "creative") {
      return isTurkish
        ? "Biraz daha özgün ve dinamik bir üslup kullan. Yaratıcı ama profesyonel sınırları aşmayan bir yaklaşım. Başarıları ve projeleri daha vurgulu anlat."
        : "Use a more original and dynamic tone. A creative but professional approach that doesn't cross boundaries. Describe achievements and projects more prominently.";
    } else if (style === "minimal") {
      return isTurkish
        ? "Kısa, net ve öz bir üslup kullan. Gereksiz süslemelerden kaçın. Her cümle değerli bilgi içermeli. Boş sözler ve doldurma cümleler kullanma."
        : "Use a short, clear and concise tone. Avoid unnecessary decorations. Every sentence should contain valuable information. Do not use empty words or filler sentences.";
    } else { // startup
      return isTurkish
        ? "Esnek, proaktif ve ürün/impact odaklı bir üslup kullan. Sonuçları ve metrikleri vurgula. Startup kültürüne uygun, dinamik ve enerjik bir yaklaşım."
        : "Use a flexible, proactive and product/impact-focused tone. Emphasize results and metrics. A dynamic and energetic approach suitable for startup culture.";
    }
  })();
  
  // Level'a göre içerik vurguları
  const levelInstructions = (() => {
    if (level === "no-experience") {
      return isTurkish
        ? "Kullanıcının iş deneyimi yok. Eğitim, projeler, kurslar, sertifikalar ve kişisel gelişim faaliyetlerine ağırlık ver. Akademik başarıları, öğrenci projelerini ve kişisel yetenekleri öne çıkar. Deneyim bölümü yoksa veya çok azsa, 'Projeler' veya 'Kişisel Gelişim' gibi alternatif bölümler oluştur."
        : "User has no work experience. Emphasize education, projects, courses, certifications, and personal development activities. Highlight academic achievements, student projects, and personal skills. If there is no experience section or very little, create alternative sections like 'Projects' or 'Personal Development'.";
    } else if (level === "intern") {
      return isTurkish
        ? "Kullanıcı stajyer seviyesinde. Staj deneyimlerini, öğrenme süreçlerini ve katkılarını vurgula. Hızlı öğrenme yeteneği ve uyum sağlama becerilerini öne çıkar. Projeler ve akademik başarıları da dahil et."
        : "User is at intern level. Emphasize internship experiences, learning processes, and contributions. Highlight quick learning ability and adaptability skills. Also include projects and academic achievements.";
    } else if (level === "junior") {
      return isTurkish
        ? "Kullanıcı junior seviyesinde. İlk iş deneyimlerini, katkılarını ve öğrenme süreçlerini vurgula. Ekip çalışması ve mentorluk aldığı konuları belirt. Başarıları ve sorumlulukları net bir şekilde anlat."
        : "User is at junior level. Emphasize first work experiences, contributions, and learning processes. Mention team work and topics where they received mentorship. Clearly describe achievements and responsibilities.";
    } else { // mid
      return isTurkish
        ? "Kullanıcı mid-level seviyesinde. Sonuç odaklı ve metrik bazlı açıklamalar kullan. Her deneyim için somut başarılar, sayısal sonuçlar ve impact vurgula. Örneğin: '%20 performans artışı', '5 kişilik ekibi yönetti', '3 projeyi başarıyla tamamladı' gibi."
        : "User is at mid-level. Use result-oriented and metric-based descriptions. For each experience, emphasize concrete achievements, numerical results, and impact. For example: '20% performance increase', 'managed a team of 5', 'successfully completed 3 projects'.";
    }
  })();
  
  // TargetRole'a göre özelleştirme
  const targetRoleInstructions = targetRole && targetRole.trim().length > 0
    ? (isTurkish
        ? `Hedef pozisyon: "${targetRole}". Özet bölümünde ve tüm açıklamalarda bu role uygun vurgular yap. Bu role özel yetenekleri ve deneyimleri öne çıkar. Role uygun anahtar kelimeler kullan.`
        : `Target role: "${targetRole}". Make appropriate emphasis for this role in the summary section and all descriptions. Highlight role-specific skills and experiences. Use keywords appropriate for the role.`)
    : (isTurkish
        ? "Özet bölümünde title (pozisyon) alanındaki bilgiyi temel alarak vurgu yap."
        : "Base the emphasis in the summary section on the information in the title (position) field.");
  
  // Deneyim formatı
  let experienceSection = "";
  if (experience.length > 0) {
    experienceSection = experience.map((exp, idx) => {
      const endDate = exp.endDate || (isTurkish ? "Devam Ediyor" : "Present");
      return `${idx + 1}. ${exp.role} - ${exp.company}
   Tarih: ${exp.startDate} - ${endDate}
   Açıklama: ${exp.description}`;
    }).join("\n\n");
  } else {
    experienceSection = isTurkish 
      ? "İş deneyimi belirtilmemiş."
      : "No work experience specified.";
  }
  
  // Eğitim formatı
  const educationSection = education.length > 0
    ? education.map((edu, idx) => {
        const endDate = edu.endDate || (isTurkish ? "Devam Ediyor" : "Present");
        return `${idx + 1}. ${edu.school} - ${edu.department}
   Tarih: ${edu.startDate} - ${endDate}`;
      }).join("\n\n")
    : (isTurkish ? "Eğitim bilgisi belirtilmemiş." : "No education information specified.");
  
  // Dil formatı
  const languagesSection = languages.length > 0
    ? languages.map(lang => `${lang.name}: ${lang.level}`).join(", ")
    : (isTurkish ? "Dil bilgisi belirtilmemiş." : "No language information specified.");
  
  // Ek notlar
  const extraNotesSection = extraNotes && extraNotes.trim().length > 0
    ? (isTurkish 
        ? `\n\nEk Notlar:\n${extraNotes}` 
        : `\n\nAdditional Notes:\n${extraNotes}`)
    : "";
  
  // Ana prompt oluşturma
  const prompt = `${isTurkish ? "Aşağıdaki bilgilere göre profesyonel bir CV oluştur" : "Create a professional CV based on the following information"}:

${isTurkish ? "Kişisel Bilgiler" : "Personal Information"}:
- ${isTurkish ? "Ad Soyad" : "Full Name"}: ${fullName}
- ${isTurkish ? "Unvan/Pozisyon" : "Title/Position"}: ${title}
${targetRole && targetRole.trim().length > 0 
  ? `- ${isTurkish ? "Hedef Pozisyon" : "Target Role"}: ${targetRole}` 
  : ""}

${isTurkish ? "Özet" : "Summary"}:
${summary}

${isTurkish ? "Yetenekler" : "Skills"}:
${skills.join(", ")}

${isTurkish ? "İş Deneyimi" : "Work Experience"}:
${experienceSection}

${isTurkish ? "Eğitim" : "Education"}:
${educationSection}

${isTurkish ? "Diller" : "Languages"}:
${languagesSection}
${extraNotesSection}

${isTurkish ? "ÖNEMLİ TALİMATLAR" : "IMPORTANT INSTRUCTIONS"}:

1. ${isTurkish ? "Dil" : "Language"}: ${isTurkish 
    ? "CV'yi Türkçe yaz. Tüm bölümler, başlıklar ve açıklamalar Türkçe olmalı." 
    : "Write the CV in English. All sections, headings and descriptions should be in English."}

2. ${isTurkish ? "CV Stili" : "CV Style"} (${style}): ${styleInstructions}

3. ${isTurkish ? "Kullanıcı Seviyesi" : "User Level"} (${level}): ${levelInstructions}

4. ${isTurkish ? "Hedef Rol" : "Target Role"}: ${targetRoleInstructions}

5. ${isTurkish ? "Yapı ve Format" : "Structure and Format"}: 
   ${isTurkish
     ? "CV'yi düz metin formatında, bölümler halinde, okunabilir ve profesyonel bir şekilde düzenle. Her bölümü net başlıklarla ayır (örn: 'KİŞİSEL BİLGİLER', 'ÖZET', 'İŞ DENEYİMİ', 'EĞİTİM', 'YETENEKLER', 'DİLLER')."
     : "Format the CV in plain text, in sections, readable and professional. Separate each section with clear headings (e.g., 'PERSONAL INFORMATION', 'SUMMARY', 'WORK EXPERIENCE', 'EDUCATION', 'SKILLS', 'LANGUAGES')."}

6. ${isTurkish ? "İçerik Kalitesi" : "Content Quality"}: 
   ${isTurkish
     ? "Gereksiz süslemelerden, boş cümlelerden ve doldurma metinlerden kaçın. Her cümle değerli bilgi içermeli. Spesifik ve somut açıklamalar kullan."
     : "Avoid unnecessary decorations, empty sentences, and filler text. Every sentence should contain valuable information. Use specific and concrete descriptions."}

7. ${isTurkish ? "ATS Uyumluluğu" : "ATS Compatibility"}: 
   ${isTurkish
     ? "CV'yi ATS (Applicant Tracking System) uyumlu formatında yaz. Karmaşık tasarım öğeleri, tablolar, grafikler veya özel karakterler kullanma. Düz metin, net başlıklar ve bullet point'ler kullan."
     : "Write the CV in ATS (Applicant Tracking System) compatible format. Do not use complex design elements, tables, graphics, or special characters. Use plain text, clear headings, and bullet points."}

${isTurkish 
  ? "Lütfen yukarıdaki tüm talimatlara göre tam, profesyonel ve özelleştirilmiş bir CV metni oluştur. Sadece CV metnini döndür, ek açıklama yapma." 
  : "Please create a complete, professional and customized CV text according to all the above instructions. Return only the CV text, do not add additional explanations."}`;

  // Development modunda kısa preview log
  if (process.env.NODE_ENV === "development") {
    console.log("📝 CV Prompt Preview:", {
      fullName,
      title,
      style,
      level,
      targetRole: targetRole || "(not specified)",
      language,
      experienceCount: experience.length,
      educationCount: education.length,
      skillsCount: skills.length,
    });
  }

  return prompt;
}

// Eski fonksiyon - geriye uyumluluk için (kullanılmıyor olabilir)
export function generateCVPrompt(request: CVGenerationRequest): string {
  const {
    jobTitle,
    yearsOfExperience,
    skills,
    education,
    currentRole,
    additionalInfo,
  } = request;

  return `Generate a professional CV/Resume in JSON format for the following requirements:

**Job Title:** ${jobTitle}
**Years of Experience:** ${yearsOfExperience}
**Skills:** ${skills.join(", ")}
**Education:** ${education}
${currentRole ? `**Current Role:** ${currentRole}` : ""}
${additionalInfo ? `**Additional Information:** ${additionalInfo}` : ""}

Please generate a complete CV in the following JSON structure:
{
  "personalInfo": {
    "name": "Full Name",
    "email": "email@example.com",
    "phone": "+1-234-567-8900",
    "location": "City, Country",
    "linkedin": "linkedin.com/in/username",
    "github": "github.com/username"
  },
  "summary": "A professional summary paragraph (2-3 sentences)",
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "location": "City, Country",
      "startDate": "MM/YYYY",
      "endDate": "MM/YYYY or Present",
      "description": [
        "Achievement or responsibility bullet point 1",
        "Achievement or responsibility bullet point 2",
        "Achievement or responsibility bullet point 3"
      ]
    }
  ],
  "education": [
    {
      "degree": "Degree Name",
      "institution": "Institution Name",
      "location": "City, Country",
      "graduationDate": "MM/YYYY",
      "gpa": "X.XX/4.00 (optional)"
    }
  ],
  "skills": [
    {
      "category": "Category Name (e.g., Programming Languages)",
      "items": ["Skill 1", "Skill 2", "Skill 3"]
    }
  ],
  "languages": [
    {
      "language": "Language Name",
      "proficiency": "Native/Fluent/Intermediate/Basic"
    }
  ],
  "certifications": [
    {
      "name": "Certification Name",
      "issuer": "Issuing Organization",
      "date": "MM/YYYY"
    }
  ]
}

Make sure the CV is realistic, professional, and matches the years of experience provided. Generate ${Math.max(2, Math.floor(yearsOfExperience / 2))} to ${Math.max(3, Math.floor(yearsOfExperience / 1.5))} relevant work experiences.
Return ONLY the JSON object, no additional text or formatting.`;
}
