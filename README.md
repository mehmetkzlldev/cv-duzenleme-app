# AI CV Generator

Modern, animasyonlu ve Groq tabanlı AI CV Generator web uygulaması. Next.js 14, TypeScript, Tailwind CSS ve Framer Motion ile geliştirilmiştir.

## 🚀 Özellikler

### Temel Özellikler
- ✨ **AI-Powered**: Groq API (Llama 3.3) ile güçlendirilmiş CV üretimi
- ⚡ **Hızlı**: Saniyeler içinde profesyonel CV oluşturma
- 🎨 **Modern UI**: Framer Motion animasyonları ile süslü arayüz
- 📱 **Responsive**: Tüm cihazlarda mükemmel görünüm
- 🎯 **ATS Uyumlu**: İş başvuruları için optimize edilmiş CV formatı

### Gelişmiş Özellikler
- 🔐 **Kullanıcı Sistemi**: Kayıt, giriş ve oturum yönetimi (Next-Auth v5)
- 📊 **CV Yönetim Paneli**: Tüm CV'lerini tek yerden yönet
- 🔍 **Arama & Filtreleme**: Dil, stil, favoriler ve metin araması
- 🏷️ **Tag Yönetimi**: CV'lerini etiketlerle organize et
- ⭐ **Favori Sistemi**: Önemli CV'lerini işaretle
- 🔗 **Public Paylaşım**: CV'lerini herkesle paylaş (login gerektirmeden)
- 💾 **Otomatik Kayıt**: Form verilerin tarayıcında otomatik kaydedilir
- 📥 **Çoklu Export**: PDF, DOCX ve TXT formatlarında indir

### CV Özelleştirme
- 🎭 **CV Stilleri**: Corporate, Creative, Minimal, Startup
- 📈 **Kariyer Seviyesi**: Deneyimsiz, Stajyer, Junior, Mid-Level
- 🎯 **Hedef Pozisyon**: CV'ni spesifik pozisyonlara göre optimize et
- 🌍 **Çoklu Dil**: Türkçe ve İngilizce CV desteği

## 🛠️ Teknolojiler

### Frontend
- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Modern UI bileşenleri
- **Framer Motion** - Production-ready animasyon kütüphanesi
- **Lucide React** - İkon kütüphanesi
- **React Hook Form** - Performanslı form yönetimi
- **Zod** - TypeScript-first schema validation

### Backend & Database
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Modern database toolkit
- **SQLite** - Development database
- **Next-Auth v5 (Auth.js)** - Authentication sistemi
- **Bcryptjs** - Şifre hashleme

### AI & Export
- **Groq SDK** - AI entegrasyonu (Llama 3.3)
- **html2pdf.js** - PDF export
- **docx** - Word document export
- **file-saver** - File download utilities

### Deployment
- **Netlify** - Hosting platform (configured)

## 📦 Kurulum

### 1. Proje Bağımlılıklarını Yükle

```bash
npm install
```

veya

```bash
yarn install
```

veya

```bash
pnpm install
```

### 2. Çevre Değişkenlerini Ayarla ⚠️ ÖNEMLİ

**⚠️ GÜVENLİK UYARISI:**
- API key'ler ASLA kod içinde hardcode edilmemelidir
- API key'ler sadece `.env.local` dosyasında saklanmalıdır
- `.env.local` dosyası `.gitignore`'a eklenmiştir (Git'e commit edilmeyecek)
- Production'da environment variables kullanın

`.env.local` dosyası oluşturun (proje root dizininde) ve Groq API anahtarınızı ekleyin:

`.env` dosyası oluşturun (proje root dizininde) ve gerekli değişkenleri ekleyin:

```env
# Groq AI API Key
GROQ_API_KEY=your_groq_api_key_here

# Database (SQLite for development)
DATABASE_URL="file:./dev.db"

# Next-Auth (Güvenlik için güçlü secret kullanın)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret_key_here_min_32_chars

# Optional: Public App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Node Environment
NODE_ENV=development
```

**Önemli Güvenlik Notları:**
- `NEXTAUTH_SECRET` için güvenli bir random string oluşturun (minimum 32 karakter):
  ```bash
  openssl rand -base64 32
  ```
- Production'da `NEXTAUTH_SECRET` mutlaka güçlü ve unique olmalıdır
- API key'ler ASLA kod içinde hardcode edilmemelidir
- `.env` dosyası `.gitignore`'a eklenmiştir (Git'e commit edilmeyecek)

**Groq API Key Nasıl Alınır?**
1. [Groq Console](https://console.groq.com/) adresine gidin
2. Hesap oluşturun veya giriş yapın
3. API Keys bölümünden yeni bir API key oluşturun
4. API key'i `.env.local` dosyasına ekleyin
5. **ÖNEMLİ:** API key'i asla kod içinde veya public repository'lerde paylaşmayın!

### 3. Veritabanını Hazırla

Prisma migration'larını çalıştırın:

```bash
npm run db:migrate
```

veya

```bash
npx prisma migrate dev
```

**Not**: İlk migration'da güvenlik tabloları (email verification, password reset, refresh tokens, audit logs) oluşturulacaktır.

### 4. Development Server'ı Başlat

```bash
npm run dev
```

veya

```bash
yarn dev
```

veya

```bash
pnpm dev
```

Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

## 📁 Proje Yapısı

```
CVanalizApp/
├── app/
│   ├── api/
│   │   └── generate-cv/
│   │       └── route.ts          # Groq API route
│   ├── cv/
│   │   └── page.tsx              # CV oluşturma sayfası
│   ├── globals.css               # Global stiller
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
├── components/
│   ├── ui/                       # shadcn/ui bileşenleri
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── textarea.tsx
│   │   └── skeleton.tsx
│   └── layout/                   # Layout bileşenleri (ileride eklenebilir)
├── lib/
│   ├── groq.ts                   # Groq SDK konfigürasyonu
│   ├── cv-prompt.ts              # CV prompt generator
│   ├── types.ts                  # TypeScript type definitions
│   └── utils.ts                  # Utility fonksiyonlar
├── components.json               # shadcn/ui config
├── next.config.mjs               # Next.js config
├── package.json                  # Dependencies
├── postcss.config.mjs            # PostCSS config
├── tailwind.config.ts            # Tailwind config
└── tsconfig.json                 # TypeScript config
```

## 🎯 Kullanım

### 1. Hesap Oluştur
- Ana sayfadan "Giriş Yap" veya "Kayıt Ol" butonuna tıklayın
- Yeni hesap oluşturun (email + şifre)

### 2. CV Oluştur
1. Dashboard'dan "Yeni CV Oluştur" butonuna tıklayın
2. 5 adımlı formu doldurun:
   - **Adım 1**: Temel Bilgiler (Ad, Pozisyon, Hedef Rol, Dil)
   - **Adım 2**: Özet & Yetenekler (Özet, Yetenekler, CV Stili, Kariyer Seviyesi)
   - **Adım 3**: Eğitim Geçmişi
   - **Adım 4**: İş Deneyimi
   - **Adım 5**: Diller & Ek Notlar
3. "CV Oluştur ve Kaydet" butonuna tıklayın
4. AI birkaç saniye içinde profesyonel CV'nizi oluşturur

### 3. CV'yi Yönet
- **Dashboard**: Tüm CV'lerinizi görüntüleyin, arayın ve filtreleyin
- **Tag Ekle**: CV'lerinizi etiketlerle organize edin
- **Favorile**: Önemli CV'lerinizi yıldızla işaretleyin
- **Paylaş**: Public link oluşturarak CV'nizi herkesle paylaşın
- **İndir**: PDF, DOCX veya TXT formatında indirin

### 4. CV'yi Özelleştir
- **Stil Seç**: Corporate, Creative, Minimal veya Startup
- **Seviye Belirle**: Deneyim seviyenize göre içerik optimize edilir
- **Hedef Belirle**: CV spesifik pozisyonlara göre hazırlanır

## 📁 Proje Yapısı (Detaylı)

```
CVanalizApp/
├── app/
│   ├── (auth)/              # Auth route group
│   │   ├── login/
│   │   └── register/
│   ├── api/
│   │   ├── auth/            # Next-Auth endpoints
│   │   ├── generate-cv/     # CV generation API
│   │   ├── register/        # User registration
│   │   └── cv/[id]/         # CV management APIs
│   ├── cv/
│   │   ├── [id]/            # CV detail page
│   │   └── page.tsx         # CV creation page
│   ├── dashboard/           # User dashboard
│   ├── share/[publicId]/    # Public CV sharing
│   ├── layout.tsx
│   └── page.tsx             # Landing page
├── components/
│   ├── cv/                  # CV-related components
│   │   ├── form/            # Form components
│   │   └── steps/           # Multi-step form steps
│   ├── dashboard/           # Dashboard components
│   ├── layout/              # Layout components
│   └── ui/                  # shadcn/ui components
├── lib/
│   ├── auth.ts              # Next-Auth config
│   ├── auth-server.ts       # Server-side auth helpers
│   ├── groq.ts              # Groq API client
│   ├── cv-prompt.ts         # AI prompt generator
│   ├── validation.ts        # Zod schemas
│   ├── types.ts             # TypeScript types
│   ├── constants.ts         # App constants
│   └── prisma.ts            # Prisma client
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── migrations/          # Database migrations
└── types/                   # TypeScript declaration files
```

## 🔧 Build ve Deploy

### Production Build

```bash
npm run build
```

### Production Server'ı Başlat

```bash
npm run start
```

### Netlify'de Deploy

Proje Netlify için yapılandırılmıştır. Deploy için:

1. [Netlify](https://netlify.com) hesabı oluşturun
2. Projeyi GitHub'a push edin
3. Netlify'de "Add new site" → "Import an existing project"
4. Repository'yi seçin
5. Build settings otomatik algılanır (veya manuel ayarla):
   - Build command: `npm run build`
   - Publish directory: `.next`
6. Environment variables ekleyin:
   - `GROQ_API_KEY`
   - `DATABASE_URL` (production SQLite veya PostgreSQL)
   - `NEXTAUTH_URL`
   - `NEXTAUTH_SECRET`
7. Deploy edin!

**Not**: Production için SQLite yerine PostgreSQL kullanmanız önerilir.

## 🔒 Güvenlik Özellikleri

### Authentication & Authorization
- ✅ **Güçlü Şifre Politikası**: Min 10 karakter, büyük/küçük harf, rakam, özel karakter
- ✅ **Şifre Hashleme**: bcrypt ile salt (12 rounds)
- ✅ **Email Doğrulama**: Kayıt sonrası email doğrulama zorunlu
- ✅ **Session Yönetimi**: Next-Auth v5 ile güvenli JWT tabanlı session
- ✅ **Güvenli Cookie'ler**: HttpOnly, Secure (production), SameSite=Lax

### Rate Limiting & Brute Force Koruması
- ✅ **Login Rate Limiting**: 5 deneme / 10 dakika
- ✅ **Brute Force Koruması**: 15 dakika kilit süresi
- ✅ **IP Bazlı Rate Limiting**: IP bazlı ek koruma
- ✅ **Generic Error Messages**: Kullanıcı enumeration engeli

### Password Reset & Email Verification
- ✅ **Güvenli Token Sistemi**: Kriptografik random token'lar (SHA-256 hash)
- ✅ **Tek Kullanımlık Token'lar**: Token'lar kullanıldıktan sonra iptal edilir
- ✅ **Süreli Token'lar**: Token'lar belirli süre sonra expire olur
- ✅ **Email Enumeration Engeli**: Her zaman aynı mesaj döner

### Audit & Logging
- ✅ **Audit Logging**: Tüm güvenlik olayları loglanır
- ✅ **Güvenli Loglama**: Şifre ve token'lar loglanmaz
- ✅ **Login Tracking**: Başarılı/başarısız login denemeleri

### Diğer Güvenlik Önlemleri
- ✅ **API Key Yönetimi**: Environment variables üzerinden
- ✅ **SQL Injection Koruması**: Prisma ORM ile
- ✅ **XSS Koruması**: React otomatik escaping
- ✅ **CSRF Koruması**: Next.js built-in koruma

## 📊 Database Schema

```prisma
model User {
  id        String   @id @default(cuid())
  name      String?
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
  cvs       Cv[]
}

model Cv {
  id            String   @id @default(cuid())
  userId        String
  title         String
  rawData       String   // JSON string
  generatedText String
  tags          String   // JSON array string
  isFavorite    Boolean  @default(false)
  language      String?
  style         String?
  level         String?
  targetRole    String?
  isPublic      Boolean  @default(false)
  publicId      String?  @unique
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  user          User     @relation(...)
}
```

## 🎨 Özellikler Detayı

### AI CV Generation
- Groq API (Llama 3.3 70B) kullanır
- Style-based prompt customization
- Level-based content emphasis
- Target role optimization
- ATS-compliant output

### Multi-Step Form
- React Hook Form ile form yönetimi
- Zod ile client & server-side validation
- localStorage persistence
- Step-by-step navigation
- Real-time validation feedback

### CV Management
- Full-text search
- Filter by language, style, favorite
- Tag management
- Public sharing with unique links
- Multiple export formats

## 🐛 Bilinen Sınırlamalar

- SQLite kullanımı development için idealdir, production için PostgreSQL önerilir
- Public link'ler URL tahminine açıktır (güçlü random ID'ler kullanılır)
- PDF export bazı Türkçe karakterlerde sorun yaşayabilir (UTF-8 desteği ile minimize edilmiştir)

## 🚧 Gelecek Özellikler (Roadmap)

- [ ] CV düzenleme ve yeniden generate
- [ ] CV şablon seçimi (farklı tasarımlar)
- [ ] Bulk export (çoklu CV indirme)
- [ ] Email ile CV gönderme
- [ ] Analytics (CV görüntülenme sayıları)
- [ ] Dark mode
- [ ] CV önizleme düzenleme modu

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! Lütfen pull request göndermeden önce değişikliklerinizi test edin.

## 📧 İletişim

Sorularınız için issue açabilirsiniz.

---

**Not**: Bu proje eğitim amaçlıdır. Production kullanımı için ek güvenlik önlemleri ve database optimizasyonu alınması önerilir.

