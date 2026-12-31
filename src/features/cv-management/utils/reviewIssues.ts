// Works out which fields still need the candidate's attention (SRS FR-CND-004).
import type { ParsedProfile } from "../types/cvReview";

export type SectionKey = "personal" | "summary" | "experience" | "education" | "skills" | "certifications";

export interface ReviewIssue {
  key: string; // also used as the "reviewed" key, e.g. "exp:abc"
  section: SectionKey;
  message: string;
  blocking: boolean; // true = required data missing, "Looks right" can't clear it
}

const lowConf = (c: number | null | undefined, threshold: number) => c !== null && c !== undefined && c < threshold;
const blank = (v: string | null | undefined) => !v || !v.trim();

export function findIssues(profile: ParsedProfile, reviewed: Set<string>, threshold: number): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  const p = profile.personalInfo;

  // Personal details
  if (blank(p.fullName.value)) issues.push({ key: "personal.fullName", section: "personal", message: "Add your full name", blocking: true });
  if (blank(p.email.value)) issues.push({ key: "personal.email", section: "personal", message: "Add your email", blocking: true });
  (["fullName", "email", "phone", "location"] as const).forEach((f) => {
    const field = p[f];
    const key = `personal.${f}`;
    if (!blank(field.value) && lowConf(field.confidence, threshold) && !reviewed.has(key)) {
      issues.push({ key, section: "personal", message: `Check your ${f === "fullName" ? "name" : f}`, blocking: false });
    }
  });

  // Summary
  if (!blank(profile.professionalSummary.value) && lowConf(profile.professionalSummary.confidence, threshold) && !reviewed.has("summary")) {
    issues.push({ key: "summary", section: "summary", message: "Check your summary", blocking: false });
  }

  // Work experience
  profile.workExperience.forEach((e) => {
    const key = `exp:${e.id}`;
    const label = e.roleTitle || e.company || "a job";
    if (blank(e.company) || blank(e.roleTitle)) {
      issues.push({ key, section: "experience", message: `Add the company and job title for ${label}`, blocking: true });
    } else if (!e.startDate) {
      issues.push({ key, section: "experience", message: `Add a start month for ${label}`, blocking: true });
    } else if (!e.isCurrent && !e.endDate) {
      issues.push({ key, section: "experience", message: `Add an end month for ${label}, or mark it as current`, blocking: true });
    } else if (e.startDate && e.endDate && !e.isCurrent && e.endDate < e.startDate) {
      issues.push({ key, section: "experience", message: `End date is before start date for ${label}`, blocking: true });
    } else if ((e.flags.length > 0 || lowConf(e.confidence, threshold)) && !reviewed.has(key)) {
      issues.push({ key, section: "experience", message: `Check ${label}`, blocking: false });
    }
  });

  // Education
  profile.education.forEach((e) => {
    const key = `edu:${e.id}`;
    if (blank(e.institution)) {
      issues.push({ key, section: "education", message: "Add the institution name", blocking: true });
    } else if ((e.flags.length > 0 || lowConf(e.confidence, threshold)) && !reviewed.has(key)) {
      issues.push({ key, section: "education", message: `Check ${e.degree || e.institution}`, blocking: false });
    }
  });

  // Skills
  profile.skills.forEach((s) => {
    const key = `skill:${s.id}`;
    if (s.origin === "AI_PARSED" && lowConf(s.confidence, threshold) && !reviewed.has(key)) {
      issues.push({ key, section: "skills", message: `Check the skill "${s.name}"`, blocking: false });
    }
  });
  profile.unmappedSkills.forEach((u) => {
    issues.push({ key: `unmapped:${u.id}`, section: "skills", message: `Decide what to do with "${u.rawText}"`, blocking: true });
  });

  // Certifications
  profile.certifications.forEach((c) => {
    const key = `cert:${c.id}`;
    if (blank(c.name)) {
      issues.push({ key, section: "certifications", message: "Add the certification name", blocking: true });
    } else if ((c.flags.length > 0 || lowConf(c.confidence, threshold)) && !reviewed.has(key)) {
      issues.push({ key, section: "certifications", message: `Check ${c.name}`, blocking: false });
    }
  });

  return issues;
}

export function countFields(profile: ParsedProfile): number {
  const p = profile.personalInfo;
  const personal = [p.fullName, p.email, p.phone, p.location].filter((f) => !blank(f.value)).length;
  return (
    personal +
    (blank(profile.professionalSummary.value) ? 0 : 1) +
    profile.workExperience.length +
    profile.education.length +
    profile.certifications.length +
    profile.skills.length
  );
}

export const newId = () => `new-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;