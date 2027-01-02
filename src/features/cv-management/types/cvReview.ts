// Types for the AI-extracted data review page (SRS FR-CND-003, FR-CND-004, FR-CND-005).
// Shape follows the parser's CandidateParsedProfile v1 output, in camelCase.
import type { CvDocument } from "./cv";

export interface SourceRef {
  page: number;
  section: string; // e.g. "Experience"
}

// Problems the parser can report on a field or entry
export type FieldFlag = "AMBIGUOUS_DATE" | "MISSING_DATA" | "LOW_CONFIDENCE";

export interface ParsedValue {
  value: string;
  confidence: number | null; // 0.00 - 1.00, null = typed by the user
  source?: SourceRef | null;
}

export interface PersonalInfo {
  fullName: ParsedValue;
  email: ParsedValue;
  phone: ParsedValue;
  location: ParsedValue;
  links: string[];
}

export interface ExperienceEntry {
  id: string;
  company: string;
  roleTitle: string;
  startDate: string | null; // "YYYY-MM"
  endDate: string | null; // "YYYY-MM", null when isCurrent
  isCurrent: boolean;
  responsibilities: string;
  rawDateText?: string | null; // what the CV actually said, e.g. "2022 - Present"
  confidence: number | null;
  source?: SourceRef | null;
  flags: FieldFlag[];
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  major: string;
  gradYear: number | null;
  confidence: number | null;
  source?: SourceRef | null;
  flags: FieldFlag[];
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  year: number | null;
  confidence: number | null;
  source?: SourceRef | null;
  flags: FieldFlag[];
}

export type Proficiency = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";

export interface SkillEntry {
  id: string;
  skillId: string | null; // canonical Skill Taxonomy id (DEV-10); null = unmapped tag waiting for review
  name: string;
  rawText?: string | null; // text found in the CV, e.g. "ReactJS"
  origin: "AI_PARSED" | "SELF_DECLARED";
  sourceSection?: string | null; // where the CV backs it up; null = self-declared only
  proficiency: Proficiency | null;
  yearsUsed: number | null;
  confidence: number | null;
}

export interface UnmappedSkill {
  id: string;
  rawText: string;
  suggestion?: { skillId: string; name: string } | null;
}

export interface ParsedProfile {
  personalInfo: PersonalInfo;
  professionalSummary: ParsedValue;
  workExperience: ExperienceEntry[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
  skills: SkillEntry[];
  unmappedSkills: UnmappedSkill[];
}

// GET /api/cv/:id/review
export interface CvReview {
  cv: CvDocument;
  profile: ParsedProfile;
  aggregateConfidence: number | null;
  parserModelVersion: string | null;
  lowConfidenceThreshold: number; // e.g. 0.70, set by Super Admin
  extractedAt: string | null; // AI-extracted snapshot time
  verifiedAt: string | null; // user-verified profile time
  draftSavedAt: string | null;
  reviewedFields: string[]; // keys the user has already checked (kept with the draft)
}

export interface SaveReviewInput {
  profile: ParsedProfile;
  reviewedFields: string[];
}

export interface SkillOption {
  skillId: string;
  name: string;
}