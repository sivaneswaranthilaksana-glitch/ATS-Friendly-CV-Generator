export type ThemeMode = 'light' | 'dark';

export interface User {
  id: string;
  fullName: string;
  email: string;
  preferredTheme: ThemeMode;
  createdAt?: string;
}

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface EducationEntry {
  _id?: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  gpaOrGrade: string;
  description: string;
}

export interface ProjectEntry {
  _id?: string;
  title: string;
  role: string;
  technologies: string[];
  startDate: string;
  endDate: string;
  description: string;
  url: string;
}

export interface ExperienceEntry {
  _id?: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

export interface CertificationEntry {
  _id?: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
}

export interface CvData {
  _id?: string;
  title: string;
  personalInfo: PersonalInfo;
  summary: string;
  education: EducationEntry[];
  skills: string[];
  projects: ProjectEntry[];
  experience: ExperienceEntry[];
  certifications: CertificationEntry[];
  lastAtsScore?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AtsCheckItem {
  id: string;
  title: string;
  status: 'pass' | 'warning';
  weight: number;
  message: string;
  recommendation: string | null;
}

export interface AtsResult {
  score: number;
  passedCount: number;
  warningCount: number;
  totalChecks: number;
  standardHeadings: string[];
  disclaimer: string;
  checks: AtsCheckItem[];
}

export interface JobMatchResult {
  matchPercentage: number;
  matchedCount: number;
  totalKeywords: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestedTerms: string[];
  disclaimer: string;
}

export interface AiSuggestionResult {
  provider: string;
  originalText: string;
  suggestedText: string;
  warnings: string[];
  reviewNotice: string;
}

export function createEmptyCv(): CvData {
  return {
    title: 'My ATS CV',
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      portfolio: '',
    },
    summary: '',
    education: [],
    skills: [],
    projects: [],
    experience: [],
    certifications: [],
  };
}
