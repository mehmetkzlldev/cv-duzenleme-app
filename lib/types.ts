export interface CVData {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    github?: string;
  };
  summary: string;
  experience: {
    title: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    description: string[];
  }[];
  education: {
    degree: string;
    institution: string;
    location: string;
    graduationDate: string;
    gpa?: string;
  }[];
  skills: {
    category: string;
    items: string[];
  }[];
  languages?: {
    language: string;
    proficiency: string;
  }[];
  certifications?: {
    name: string;
    issuer: string;
    date: string;
  }[];
}

export interface CVGenerationRequest {
  jobTitle: string;
  yearsOfExperience: number;
  skills: string[];
  education: string;
  currentRole?: string;
  additionalInfo?: string;
}

export interface CvRequestData {
  fullName: string;
  title: string;
  summary: string;
  skills: string[];
  experience: CvExperience[];
  education: CvEducation[];
  languages: CvLanguage[];
  language: "tr" | "en";
  style: "corporate" | "creative" | "minimal" | "startup";
  level: "no-experience" | "intern" | "junior" | "mid";
  targetRole: string;
  extraNotes?: string;
  skillsInput?: string; // Internal field for form input
}

export interface CvExperience {
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  description: string;
}

export interface CvEducation {
  school: string;
  department: string;
  startDate: string;
  endDate?: string;
}

export interface CvLanguage {
  name: string;
  level: string;
}

export interface CvPreviewProps {
  cvText: string;
  isLoading: boolean;
}

export interface DownloadPdfButtonProps {
  cvText: string;
}

export interface SectionCardProps {
  index: number;
  title: string;
  onRemove: () => void;
  canRemove?: boolean;
  children: React.ReactNode;
}

export interface SectionHeaderProps {
  title: string;
  addButtonLabel: string;
  onAdd: () => void;
  required?: boolean;
}

/**
 * CV Analiz Sonucu
 * Groq API'den dönen CV skorlama ve öneri sonuçları
 */
export interface CvScoreResult {
  score: number; // 0-100 arası skor
  strengths: string[]; // Güçlü yönler listesi
  suggestions: string[]; // İyileştirme önerileri listesi
}
