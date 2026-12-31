import type { SkillGapAnalysis, SkillGapReport } from "../types/skill-gap";

export const MOCK_SKILL_GAP_REPORT: SkillGapReport = {
  schemaVersion: "1.0",
  requirementVersion: "requirements-v3",
  readinessScore: 82,
  readinessTier: "NEAR_READY_TRAINABLE",
  mandatoryCoveragePct: 83.3,
  preferredCoveragePct: 50,
  criticalCount: 0,
  moderateCount: 1,
  minorCount: 1,
  recruiterTrainabilityBrief:
    "Mandatory coverage is 83.3%. Power BI is the mandatory development area; DAX is preferred. The engine reports one moderate and one minor gap. This is not a hiring recommendation.",
  candidateGrowthReport:
    "Your profile shows 83.3% mandatory-skill coverage. SQL and Python are demonstrated strengths. You can add a project or work example for any skill that is not yet evidenced in your profile.",
  reportId: "gap-c1042-v3",
  tenantId: "tenant-acme-001",
  applicationId: "app-c1042",
  candidateId: "candidate-c1042",
  jobId: "job-bi-analyst",
  candidateVisibleAt: "2026-12-25T16:31:00.000Z",
  createdAt: "2026-12-25T16:31:00.000Z",
  isOutdated: false,
  items: [
    {
      canonicalSkillId: "skill-sql",
      skillName: "SQL",
      requirementType: "MANDATORY",
      gapStatus: "FULLY_MET",
      evidenceState: "EVIDENCED",
      targetLevel: "ADVANCED",
      actualLevel: "ADVANCED",
      severity: null,
      rampUp: null,
      evidence: [
        {
          source: "VERIFIED_SKILL",
          summary: "Verified through structured skill evidence.",
          confidence: 0.94,
        },
      ],
      rationale: "Demonstrated proficiency meets the role requirement.",
      verificationQuestion: null,
    },
    {
      canonicalSkillId: "skill-power-bi",
      skillName: "Power BI",
      requirementType: "MANDATORY",
      gapStatus: "PROFICIENCY_DEFICIT",
      evidenceState: "EVIDENCED",
      targetLevel: "ADVANCED",
      actualLevel: "INTERMEDIATE",
      severity: "MODERATE",
      rampUp: "MEDIUM",
      evidence: [
        {
          source: "CV",
          summary: "Power BI experience is present in the submitted profile.",
          confidence: 0.82,
        },
      ],
      rationale: "Related experience is present; advanced modeling depth needs validation.",
      verificationQuestion:
        "Can you describe a complex Power BI model you designed?",
    },
    {
      canonicalSkillId: "skill-python",
      skillName: "Python",
      requirementType: "PREFERRED",
      gapStatus: "FULLY_MET",
      evidenceState: "EVIDENCED",
      targetLevel: "INTERMEDIATE",
      actualLevel: "ADVANCED",
      severity: null,
      rampUp: null,
      evidence: [
        {
          source: "CV",
          summary: "Python experience is supported by project evidence.",
          confidence: 0.88,
        },
      ],
      rationale: "Available evidence exceeds the preferred proficiency level.",
      verificationQuestion: null,
    },
    {
      canonicalSkillId: "skill-dax",
      skillName: "DAX",
      requirementType: "PREFERRED",
      gapStatus: "MISSING",
      evidenceState: "NOT_EVIDENCED_IN_CV",
      targetLevel: "INTERMEDIATE",
      actualLevel: null,
      severity: "MINOR",
      rampUp: "SHORT",
      evidence: [],
      rationale:
        "DAX is not evidenced in the submitted profile; this is not confirmation that the skill is absent.",
      verificationQuestion: "Have you used DAX to create measures or calculated columns?",
    },
  ],
  corrections: [
    {
      correctionId: "correction-1",
      itemSkillName: "Power BI",
      field: "actualLevel",
      previousValue: "BEGINNER",
      correctedValue: "INTERMEDIATE",
      source: "RECRUITER",
      reviewerId: "reviewer-demo",
      correctedAt: "2026-12-26T08:30:00.000Z",
    },
  ],
};

export const MOCK_PRE_APPLICATION_RESULT: SkillGapAnalysis = {
  schemaVersion: "1.0",
  requirementVersion: "requirements-v4",
  readinessScore: 76,
  readinessTier: "NEAR_READY_TRAINABLE",
  mandatoryCoveragePct: 75,
  preferredCoveragePct: 50,
  criticalCount: 0,
  moderateCount: 1,
  minorCount: 1,
  items: MOCK_SKILL_GAP_REPORT.items.map((item) => ({
    ...item,
    verificationQuestion: item.verificationQuestion ?? null,
  })),
  recruiterTrainabilityBrief: null,
  candidateGrowthReport:
    "Your profile shows 75% mandatory-skill coverage. Add a relevant project or work example for any skill that is not yet evidenced.",
};

export const MOCK_SKILL_GAP_JOB = {
  id: "job-bi-analyst",
  title: "Senior BI & Data Analyst",
  company: "BlueWave Labs",
};
