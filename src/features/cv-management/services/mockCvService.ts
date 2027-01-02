// Fake backend for development. Used only when NEXT_PUBLIC_CV_MOCK=true.
import type { CvDocument, CvListResult, CvStatus, UploadCvInput } from "../types/cv";
import type { CvHistory, CvHistoryEvent, CvSnapshotDetail, CvSnapshotSummary } from "../types/cvHistory";
import type { CvReview, ParsedProfile, SaveReviewInput, SkillOption } from "../types/cvReview";
import { CvApiError } from "../utils/cvErrors";
import { makeMockPdf } from "../utils/mockPdf";

const LIMIT = 5;
const THRESHOLD = 0.7;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

const day = 86_400_000;
const at = (daysAgo: number) => new Date(Date.now() - day * daysAgo).toISOString();
const store: CvDocument[] = [
  { id: "mock-1", versionName: "Software Engineer CV", originalFileName: "Kasun_Perera_SE_2026.pdf", fileType: "PDF", fileSize: 1_800_000, isPrimary: true, parsingStatus: "PENDING_REVIEW", confidence: 0.86, status: "ACTIVE", usedInApplications: 1, ocrUsed: false, createdAt: at(13), updatedAt: at(13) },
  { id: "mock-2", versionName: "Frontend Focused CV", originalFileName: "Kasun_Perera_Frontend.docx", fileType: "DOCX", fileSize: 640_000, isPrimary: false, parsingStatus: "VERIFIED", confidence: 0.92, status: "ACTIVE", usedInApplications: 2, ocrUsed: false, createdAt: at(59), updatedAt: at(59) },
  { id: "mock-3", versionName: "Scanned CV 2024", originalFileName: "CV_scan.pdf", fileType: "PDF", fileSize: 4_200_000, isPrimary: false, parsingStatus: "PARTIAL", confidence: 0.58, status: "ACTIVE", usedInApplications: 0, ocrUsed: true, createdAt: at(290), updatedAt: at(290) },
  { id: "mock-4", versionName: "Graduate CV", originalFileName: "Kasun_Perera_Grad.pdf", fileType: "PDF", fileSize: 380_000, isPrimary: false, parsingStatus: "VERIFIED", confidence: 0.9, status: "ARCHIVED", usedInApplications: 0, ocrUsed: false, createdAt: at(1270), updatedAt: at(1270) },
];
const SEED_IDS = new Set(store.map((d) => d.id));
const active = () => store.filter((d) => (d.status ?? "ACTIVE") === "ACTIVE");
const uploadedAt = new Map<string, number>();
const reviews = new Map<string, { profile: ParsedProfile; draftSavedAt: string | null; verifiedAt: string | null; reviewedFields: string[] }>();

const TAXONOMY: SkillOption[] = [
  "React", "Node.js", "TypeScript", "JavaScript", "MongoDB", "Docker", "Kubernetes", "Python", "Java", "Spring Boot",
  "PostgreSQL", "AWS", "Git", "REST APIs", "GraphQL", "Next.js", "Tailwind CSS", "Figma", "Agile", "Communication",
].map((name, i) => ({ skillId: `sk-${i + 1}`, name }));
const sk = (name: string) => TAXONOMY.find((t) => t.name === name)!.skillId;

function sampleProfile(): ParsedProfile {
  const src = (section: string) => ({ page: 1, section });
  return {
    personalInfo: {
      fullName: { value: "Kasun Perera", confidence: 0.98, source: src("Contact") },
      email: { value: "kasun.perera@example.com", confidence: 0.97, source: src("Contact") },
      phone: { value: "+94 77 123 4567", confidence: 0.62, source: src("Contact") },
      location: { value: "Colombo, Sri Lanka", confidence: 0.91, source: src("Contact") },
      links: ["linkedin.com/in/kasun-example"],
    },
    professionalSummary: {
      value: "Software engineer with 3 years of experience building web apps with React and Node.js.",
      confidence: 0.88,
      source: src("Summary"),
    },
    workExperience: [
      {
        id: "exp-1",
        company: "Example Tech (Pvt) Ltd",
        roleTitle: "Associate Software Engineer",
        startDate: null,
        endDate: null,
        isCurrent: true,
        responsibilities: "Built React dashboards and Node.js APIs. Worked in an Agile team of 6.",
        rawDateText: "2022 - Present",
        confidence: 0.66,
        source: src("Experience"),
        flags: ["AMBIGUOUS_DATE"],
      },
      {
        id: "exp-2",
        company: "Sample Labs",
        roleTitle: "Software Engineering Intern",
        startDate: "2021-06",
        endDate: "2021-12",
        isCurrent: false,
        responsibilities: "Wrote unit tests and fixed UI bugs.",
        rawDateText: "Jun 2021 - Dec 2021",
        confidence: 0.93,
        source: src("Experience"),
        flags: [],
      },
    ],
    education: [
      {
        id: "edu-1",
        institution: "Sample University",
        degree: "BSc (Hons)",
        major: "Software Engineering",
        gradYear: null,
        confidence: 0.81,
        source: src("Education"),
        flags: ["MISSING_DATA"],
      },
    ],
    certifications: [
      { id: "cert-1", name: "AWS Cloud Practitioner", issuer: "Amazon Web Services", year: 2023, confidence: 0.9, source: src("Certifications"), flags: [] },
    ],
    skills: [
      { id: "s-1", skillId: sk("React"), name: "React", rawText: "ReactJS", origin: "AI_PARSED", sourceSection: "Experience", proficiency: "ADVANCED", yearsUsed: 3, confidence: 0.95 },
      { id: "s-2", skillId: sk("Node.js"), name: "Node.js", rawText: "NodeJS", origin: "AI_PARSED", sourceSection: "Experience", proficiency: "INTERMEDIATE", yearsUsed: 2, confidence: 0.93 },
      { id: "s-3", skillId: sk("TypeScript"), name: "TypeScript", rawText: "TS", origin: "AI_PARSED", sourceSection: "Skills", proficiency: null, yearsUsed: null, confidence: 0.64 },
      { id: "s-4", skillId: sk("MongoDB"), name: "MongoDB", rawText: "MongoDB", origin: "AI_PARSED", sourceSection: "Skills", proficiency: null, yearsUsed: null, confidence: 0.9 },
      { id: "s-5", skillId: sk("Kubernetes"), name: "Kubernetes", rawText: "K8s", origin: "AI_PARSED", sourceSection: "Skills", proficiency: null, yearsUsed: null, confidence: 0.78 },
    ],
    unmappedSkills: [
      { id: "u-1", rawText: "Dockr", suggestion: { skillId: sk("Docker"), name: "Docker" } },
      { id: "u-2", rawText: "LangGraph", suggestion: null },
    ],
  };
}

function reviewFor(doc: CvDocument): CvReview {
  if (!reviews.has(doc.id)) reviews.set(doc.id, { profile: sampleProfile(), draftSavedAt: null, verifiedAt: null, reviewedFields: [] });
  const r = reviews.get(doc.id)!;
  return {
    cv: clone(doc),
    profile: clone(r.profile),
    aggregateConfidence: doc.confidence ?? 0.86,
    parserModelVersion: "cv-parser-mock-1",
    lowConfidenceThreshold: THRESHOLD,
    extractedAt: doc.updatedAt,
    verifiedAt: r.verifiedAt,
    draftSavedAt: r.draftSavedAt,
    reviewedFields: [...r.reviewedFields],
  };
}

function findDoc(id: string) {
  let doc = store.find((d) => d.id === id);
  // After a page refresh the in-memory store is empty, so rebuild a "ready to review" mock CV
  if (!doc && id.startsWith("mock-") && !SEED_IDS.has(id)) {
    const now = new Date().toISOString();
    doc = {
      id, versionName: "Software Engineer CV", originalFileName: "Kasun_Perera_SE_2026.pdf", fileType: "PDF",
      fileSize: 1_800_000, isPrimary: false, parsingStatus: "PENDING_REVIEW", confidence: 0.86, status: "ACTIVE", usedInApplications: 0, ocrUsed: false, createdAt: now, updatedAt: now,
    };
    store.push(doc);
  }
  if (!doc) throw new CvApiError("UNKNOWN", "We couldn't find this CV. It may have been deleted.", 404);
  return doc;
}

function promoteNext(leavingId: string) {
  const next = [...active()].filter((d) => d.id !== leavingId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  store.forEach((d) => (d.isPrimary = !!next && d.id === next.id));
}

// Sample applications that used the seeded CVs (jobs come from DEV-13 in the real system)
const MOCK_APPS: Record<string, { jobTitle: string; companyName: string; ref: string; daysAgo: number }[]> = {
  "mock-1": [{ jobTitle: "Associate Software Engineer", companyName: "Lanka Tech Solutions", ref: "APP-2026-009412", daysAgo: 6 }],
  "mock-2": [
    { jobTitle: "Frontend Developer", companyName: "Bluewave Digital", ref: "APP-2026-008833", daysAgo: 21 },
    { jobTitle: "React Developer (Intern)", companyName: "Kandy Innovations", ref: "APP-2026-007105", daysAgo: 45 },
  ],
};

function historyFor(doc: CvDocument): CvHistory {
  const created = new Date(doc.createdAt).getTime();
  const iso = (ms: number) => new Date(ms).toISOString();
  const parsedAt = created + 60_000;
  const verifiedAt = doc.parsingStatus === "VERIFIED" ? created + 2 * day : created + 4 * day;
  const snapshots: CvSnapshotSummary[] = (MOCK_APPS[doc.id] ?? []).map((a, i) => ({
    id: `snap-${doc.id}-${i + 1}`,
    createdAt: at(a.daysAgo),
    versionName: doc.versionName,
    originalFileName: doc.originalFileName,
    fileType: doc.fileType,
    verifiedAt: iso(verifiedAt),
    skillCount: 5 - i,
    experienceCount: 2,
    source: "APPLICATION",
    application: { id: `app-${i + 1}`, reference: a.ref, jobTitle: a.jobTitle, companyName: a.companyName },
  }));
  const events: CvHistoryEvent[] = [
    { type: "UPLOADED", at: doc.createdAt },
    doc.parsingStatus === "FAILED" ? { type: "PARSE_FAILED", at: iso(parsedAt) } : { type: "PARSED", at: iso(parsedAt), confidence: doc.confidence },
    ...(snapshots.length || doc.parsingStatus === "VERIFIED" ? [{ type: "VERIFIED" as const, at: iso(verifiedAt) }] : []),
    ...(doc.parsingStatus === "PENDING_REVIEW" || doc.parsingStatus === "PARTIAL" ? [{ type: "DRAFT_SAVED" as const, at: iso(created + 5 * day) }] : []),
    ...snapshots.map((s) => ({ type: "APPLIED" as const, at: s.createdAt, snapshotId: s.id, jobTitle: s.application?.jobTitle, companyName: s.application?.companyName })),
  ];
  events.sort((a, b) => b.at.localeCompare(a.at));
  return { cv: clone(doc), events, snapshots, changedSinceLastSnapshot: doc.id === "mock-1" };
}

export const mockCvService = {
  async getSnapshot(snapshotId: string): Promise<CvSnapshotDetail> {
    await wait(350);
    const cvId = snapshotId.replace(/^snap-/, "").replace(/-\d+$/, "");
    const snap = historyFor(findDoc(cvId)).snapshots.find((x) => x.id === snapshotId);
    if (!snap) throw new CvApiError("UNKNOWN", "We couldn't find this locked copy.", 404);
    const profile = sampleProfile();
    profile.skills = profile.skills.slice(0, snap.skillCount);
    return { ...snap, cvDocumentId: cvId, profile };
  },

  async getSnapshotFile(snapshotId: string): Promise<Blob> {
    const cvId = snapshotId.replace(/^snap-/, "").replace(/-\d+$/, "");
    return mockCvService.getCvFile(cvId);
  },

  async getCvHistory(id: string): Promise<CvHistory> {
    await wait(350);
    return historyFor(findDoc(id));
  },

  async listMyCvs(): Promise<CvListResult> {
    await wait(300);
    return { items: clone(active()), archived: clone(store.filter((d) => d.status === "ARCHIVED")), limit: LIMIT };
  },

  async renameCv(id: string, versionName: string): Promise<CvDocument> {
    await wait(300);
    const doc = findDoc(id);
    if (!versionName.trim()) throw new CvApiError("VERSION_NAME_REQUIRED", "Give this CV version a name.", 400);
    doc.versionName = versionName.trim();
    return clone(doc);
  },

  async setPrimary(id: string): Promise<CvDocument> {
    await wait(300);
    const doc = findDoc(id);
    if (doc.status === "ARCHIVED") throw new CvApiError("UNKNOWN", "Restore this CV before making it your primary CV.", 409);
    store.forEach((d) => (d.isPrimary = d.id === id));
    return clone(doc);
  },

  async archiveCv(id: string): Promise<CvDocument> {
    await wait(300);
    const doc = findDoc(id);
    const wasPrimary = doc.isPrimary;
    Object.assign(doc, { status: "ARCHIVED", isPrimary: false });
    if (wasPrimary) promoteNext(id);
    return clone(doc);
  },

  async restoreCv(id: string): Promise<CvDocument> {
    await wait(300);
    const doc = findDoc(id);
    if (active().length >= LIMIT) throw new CvApiError("VERSION_LIMIT_REACHED", `You already have ${LIMIT} active CVs. Archive one before restoring this.`, 409);
    Object.assign(doc, { status: "ACTIVE", isPrimary: !active().some((d) => d.isPrimary) });
    return clone(doc);
  },

  async deleteCv(id: string): Promise<void> {
    await wait(300);
    const doc = findDoc(id);
    if ((doc.usedInApplications ?? 0) > 0) {
      const n = doc.usedInApplications!;
      throw new CvApiError("UNKNOWN", `This CV is attached to ${n} application${n === 1 ? "" : "s"}, so it can't be deleted. You can archive it instead.`, 409);
    }
    const wasPrimary = doc.isPrimary && doc.status !== "ARCHIVED";
    store.splice(store.indexOf(doc), 1);
    if (wasPrimary) promoteNext(id);
  },

  async downloadCv(id: string): Promise<Blob> {
    return mockCvService.getCvFile(id);
  },

  async uploadCv(input: UploadCvInput, onProgress?: (p: number) => void): Promise<CvDocument> {
    if (active().length >= LIMIT) {
      throw new CvApiError("VERSION_LIMIT_REACHED", "You can keep 5 CV versions. Archive or delete one in My CVs first.", 409);
    }
    for (let p = 10; p <= 100; p += 10) {
      await wait(120);
      onProgress?.(p);
    }
    if (input.file.name.toLowerCase().includes("locked")) {
      throw new CvApiError("PASSWORD_PROTECTED", "This PDF is password-protected. Remove the password and upload it again.", 422);
    }
    const now = new Date().toISOString();
    const doc: CvDocument = {
      id: `mock-${Date.now()}`,
      versionName: input.versionName.trim(),
      originalFileName: input.file.name,
      fileType: input.file.name.toLowerCase().endsWith(".pdf") ? "PDF" : "DOCX",
      fileSize: input.file.size,
      isPrimary: input.isPrimary,
      parsingStatus: "QUEUED",
      confidence: null,
      status: "ACTIVE",
      usedInApplications: 0,
      ocrUsed: false,
      createdAt: now,
      updatedAt: now,
    };
    if (doc.isPrimary) store.forEach((d) => (d.isPrimary = false));
    store.push(doc);
    uploadedAt.set(doc.id, Date.now());
    return clone(doc);
  },

  // QUEUED for 3s -> PROCESSING for 5s -> PENDING_REVIEW
  async getCvStatus(id: string): Promise<CvStatus> {
    await wait(200);
    const doc = findDoc(id);
    const age = Date.now() - (uploadedAt.get(id) ?? 0);
    if (doc.parsingStatus !== "VERIFIED") {
      doc.parsingStatus = age < 3000 ? "QUEUED" : age < 8000 ? "PROCESSING" : "PENDING_REVIEW";
      if (doc.parsingStatus === "PENDING_REVIEW") doc.confidence = 0.86;
    }
    return { id, parsingStatus: doc.parsingStatus, confidence: doc.confidence, updatedAt: new Date().toISOString() };
  },

  async getCvReview(id: string): Promise<CvReview> {
    await wait(400);
    const doc = findDoc(id);
    if (doc.parsingStatus === "QUEUED" || doc.parsingStatus === "PROCESSING") {
      throw new CvApiError("UNKNOWN", "AI is still reading this CV. Try again in a moment.", 409);
    }
    return reviewFor(doc);
  },

  async saveDraft(id: string, input: SaveReviewInput): Promise<CvReview> {
    await wait(500);
    const doc = findDoc(id);
    reviewFor(doc);
    reviews.set(id, { ...reviews.get(id)!, profile: clone(input.profile), reviewedFields: [...input.reviewedFields], draftSavedAt: new Date().toISOString() });
    return reviewFor(doc);
  },

  async verifyCv(id: string, input: SaveReviewInput): Promise<CvReview> {
    await wait(700);
    const doc = findDoc(id);
    reviewFor(doc);
    const now = new Date().toISOString();
    reviews.set(id, { profile: clone(input.profile), reviewedFields: [...input.reviewedFields], draftSavedAt: now, verifiedAt: now });
    doc.parsingStatus = "VERIFIED";
    doc.updatedAt = now;
    return reviewFor(doc);
  },

  async getCvFile(id: string): Promise<Blob> {
    await wait(300);
    const doc = findDoc(id);
    if (doc.fileType === "DOCX") return new Blob(["mock docx"], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    return makeMockPdf([
      { text: "Kasun Perera", size: 22, bold: true },
      { text: "Software Engineer  |  Colombo, Sri Lanka  |  +94 77 123 4567", size: 10 },
      { text: "kasun.perera@example.com  |  linkedin.com/in/kasun-example", size: 10 },
      { text: "SUMMARY", size: 12, bold: true, gapBefore: 14 },
      { text: "Software engineer with 3 years of experience building web apps with React and Node.js." },
      { text: "EXPERIENCE", size: 12, bold: true, gapBefore: 14 },
      { text: "Associate Software Engineer - Example Tech (Pvt) Ltd     2022 - Present", bold: true },
      { text: "Built React dashboards and Node.js APIs. Worked in an Agile team of 6." },
      { text: "Software Engineering Intern - Sample Labs     Jun 2021 - Dec 2021", bold: true, gapBefore: 6 },
      { text: "Wrote unit tests and fixed UI bugs." },
      { text: "EDUCATION", size: 12, bold: true, gapBefore: 14 },
      { text: "BSc (Hons) Software Engineering - Sample University" },
      { text: "CERTIFICATIONS", size: 12, bold: true, gapBefore: 14 },
      { text: "AWS Cloud Practitioner - Amazon Web Services (2023)" },
      { text: "SKILLS", size: 12, bold: true, gapBefore: 14 },
      { text: "ReactJS, NodeJS, TS, MongoDB, K8s, Dockr, LangGraph" },
    ]);
  },

  async searchSkills(query: string): Promise<SkillOption[]> {
    await wait(150);
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TAXONOMY.filter((t) => t.name.toLowerCase().includes(q)).slice(0, 6);
  },
};