import type { Job } from "../types/job";

export const cvs = [
  { id: "software-v2", name: "Software Engineer CV", version: 2, primary: true, verified: false,
    uploaded: "2026-12-18", summary: "Software engineer · 4 years building accessible React and TypeScript products. Led a checkout redesign and mentored two developers." },
  { id: "full-stack-v1", name: "Full-Stack Developer CV", version: 1, primary: false, verified: true,
    uploaded: "2026-11-02", summary: "Full-stack developer · 3 years developing Node.js APIs and React dashboards. Built inventory reporting with PostgreSQL." },
];

export type Question = {
  questionId: string;
  question: string;
  required: boolean;
  type: "text" | "yes-no" | "choice";
  options?: string[];
};

export function questionsFor(job: Job): Question[] {
  return [
    { questionId: "experience", question: `How have you used ${job.mustHave[0]} in a project or role?`, required: true, type: "text" },
    { questionId: "arrangement", question: `Can you work with this arrangement (${job.arrangement})?`, required: true, type: "yes-no", options: ["Yes", "No"] },
    { questionId: "availability", question: "When could you start?", required: false, type: "choice",
      options: ["Immediately", "Within a month", "In 1–2 months", "Later"] },
  ];
}

export type Draft = { cvId: string; answers: Record<string, string>; note: string; consent: boolean };
export type Receipt = {
  jobId: string;
  reference: string;
  submittedAt: string;
  cvId: string;
  status: "Applied" | "Under review" | "Interview";
};

export function validateDraft(draft: Draft, questions: Question[]) {
  const errors: Record<string, string> = {};
  if (!cvs.some(cv => cv.id === draft.cvId)) errors.cv = "Choose an available CV.";
  for (const q of questions) {
    const value = draft.answers[q.questionId] ?? "";
    if (q.required && !value.trim()) errors[q.questionId] = "Answer this question.";
    else if (value && q.options && !q.options.includes(value)) errors[q.questionId] = "Choose a listed option.";
    else if (value.length > 500) errors[q.questionId] = "Use 500 characters or fewer.";
  }
  if (draft.note.length > 1500) errors.note = "Use 1,500 characters or fewer.";
  if (!draft.consent) errors.consent = "Confirm processing consent to continue.";
  return errors;
}

export function eligible(job: Job | undefined, today: string) {
  return job?.status === "published" && Boolean(today) && job.closesAt >= today;
}

export interface ApplicationService {
  submit(jobId: string, draft: Draft): Promise<Receipt>;
}

// Called inside the storage lock. Re-read eligibility and duplicates at submission time.
export function prepareReceipt(job: Job | undefined, draft: Draft, existing: Receipt | undefined,
  today: string, now: Date): Receipt {
  if (existing) return existing;
  if (!job || !eligible(job, today)) throw new Error("This job is no longer open.");
  if (Object.keys(validateDraft(draft, questionsFor(job))).length) {
    throw new Error("Review your CV, answers and consent.");
  }
  return {
    jobId: job.id, cvId: draft.cvId, submittedAt: now.toISOString(), status: "Applied",
    reference: `APP-${today.slice(0, 4)}-${crypto.randomUUID().toUpperCase()}`,
  };
}

export function parseReceipts(raw: string | null): Receipt[] {
  if (raw === null) return [];
  const records: unknown = JSON.parse(raw);
  if (!Array.isArray(records) || !records.every(r =>
    r && typeof r.jobId === "string" && r.status === "Applied" &&
    typeof r.reference === "string" && /^APP-\d{4}-[A-F0-9-]+$/.test(r.reference) &&
    typeof r.submittedAt === "string" && Number.isFinite(Date.parse(r.submittedAt)) &&
    cvs.some(cv => cv.id === r.cvId))) throw new Error("Invalid demo receipts.");
  return records;
}
