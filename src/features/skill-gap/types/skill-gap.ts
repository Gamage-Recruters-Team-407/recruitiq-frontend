import { z } from "zod";

export const SKILL_LEVELS = [
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
  "EXPERT",
] as const;

export const GAP_STATUSES = [
  "FULLY_MET",
  "TRANSFERABLE_ADJACENT",
  "PROFICIENCY_DEFICIT",
  "MISSING",
] as const;

export const SkillGapItemSchema = z.object({
  canonicalSkillId: z.string().nullable(),
  skillName: z.string().min(1),
  requirementType: z.enum(["MANDATORY", "PREFERRED"]),
  gapStatus: z.enum(GAP_STATUSES),
  evidenceState: z.enum([
    "EVIDENCED",
    "NOT_EVIDENCED_IN_CV",
    "CONFIRMED_MISSING",
  ]),
  targetLevel: z.enum(SKILL_LEVELS),
  actualLevel: z.enum(SKILL_LEVELS).nullable(),
  severity: z.enum(["CRITICAL", "MODERATE", "MINOR"]).nullable(),
  rampUp: z.enum(["SHORT", "MEDIUM", "LONG"]).nullable(),
  evidence: z.array(
    z.object({
      source: z.enum([
        "VERIFIED_SKILL",
        "CV",
        "MATCH",
        "TAXONOMY",
        "HUMAN_REVIEW",
      ]),
      referenceId: z.string().optional(),
      summary: z.string(),
      confidence: z.number().min(0).max(1).optional(),
    }).strict(),
  ),
  rationale: z.string().min(1),
  verificationQuestion: z.string().nullable(),
  estimateLabel: z.literal("STANDARD_ESTIMATE").nullable().optional(),
}).strict();

export const SkillGapAnalysisSchema = z.object({
  schemaVersion: z.literal("1.0"),
  requirementVersion: z.string().min(1),
  readinessScore: z.number().min(0).max(100),
  readinessTier: z.enum([
    "ROLE_READY",
    "NEAR_READY_TRAINABLE",
    "DEVELOPING_FIT",
    "SIGNIFICANT_GAP",
  ]),
  mandatoryCoveragePct: z.number().min(0).max(100),
  preferredCoveragePct: z.number().min(0).max(100),
  criticalCount: z.number().int().nonnegative(),
  moderateCount: z.number().int().nonnegative(),
  minorCount: z.number().int().nonnegative(),
  items: z.array(SkillGapItemSchema),
  recruiterTrainabilityBrief: z.string().min(1).max(4000).nullable().optional(),
  candidateGrowthReport: z.string().min(1).max(4000).nullable().optional(),
}).strict();

export const SkillGapCorrectionSchema = z.object({
  correctionId: z.string().min(1),
  itemSkillName: z.string().min(1),
  field: z.enum(["gapStatus", "evidenceState", "targetLevel", "actualLevel"]),
  previousValue: z.string().nullable(),
  correctedValue: z.string().nullable(),
  source: z.enum(["CANDIDATE", "RECRUITER", "HIRING_MANAGER", "ADMIN"]),
  reviewerId: z.string().min(1),
  correctedAt: z.string().datetime({ offset: true }),
}).strict();

export const SkillGapReportItemSchema = SkillGapItemSchema.extend({
  verificationQuestion: z.string().min(1).max(500).nullable().optional(),
});

export const SkillGapReportSchema = SkillGapAnalysisSchema.extend({
  items: z.array(SkillGapReportItemSchema),
  recruiterTrainabilityBrief: z.string().min(1).max(4000).nullable().optional(),
  candidateGrowthReport: z.string().min(1).max(4000).nullable().optional(),
  reportId: z.string().min(1),
  tenantId: z.string().min(1),
  applicationId: z.string().nullable(),
  candidateId: z.string().min(1),
  jobId: z.string().min(1),
  candidateVisibleAt: z.string().datetime({ offset: true }).nullable(),
  createdAt: z.string().datetime({ offset: true }),
  isOutdated: z.boolean(),
  corrections: z.array(SkillGapCorrectionSchema).optional(),
}).strict();

export const PreApplicationCheckRequestSchema = z.object({
  jobId: z.string().trim().min(1).max(128),
}).strict();

export type SkillGapItem = z.infer<typeof SkillGapItemSchema>;
export type SkillGapReportItem = z.infer<typeof SkillGapReportItemSchema>;
export type SkillGapAnalysis = z.infer<typeof SkillGapAnalysisSchema>;
export type SkillGapReport = z.infer<typeof SkillGapReportSchema>;
export type PreApplicationCheckRequest = z.infer<
  typeof PreApplicationCheckRequestSchema
>;
export type SkillGapAudience = "candidate" | "recruiter";
