export type UserRole = 'HIRING_MANAGER' | 'HR_RECRUITER' | 'COMPANY_ADMIN';

export type StageKey =
  | 'APPLIED'
  | 'AI_SCREENED'
  | 'SHORTLISTED'
  | 'TECHNICAL_ASSESSMENT'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERVIEW_COMPLETED'
  | 'OFFER_EXTENDED'
  | 'HIRED'
  | 'REJECTED'
  | 'WITHDRAWN';

export type AnchorCategory =
  | 'ENTRY'
  | 'ACTIVE_REVIEW'
  | 'INTERVIEW'
  | 'TERMINAL_SUCCESS'
  | 'TERMINAL_NON_HIRE';

export type MatchTier = 'STRONG_FIT' | 'GOOD_FIT' | 'PARTIAL_FIT' | 'LOW_FIT';

export type ReadinessTier =
  | 'ROLE_READY'
  | 'NEAR_READY_TRAINABLE'
  | 'DEVELOPING_FIT'
  | 'SIGNIFICANT_GAP';

export type SlaStatus = 'OK' | 'AMBER' | 'OVERDUE';

export type RejectionReasonCode =
  | 'CRITICAL_TECHNICAL_SKILL_GAP'
  | 'INSUFFICIENT_EXPERIENCE_DEPTH'
  | 'ROLE_FILLED_BY_HIGHER_FIT_FINALIST'
  | 'COMPENSATION_LOCATION_MISMATCH'
  | 'DID_NOT_PASS_TECHNICAL_INTERVIEW'
  | 'OFFER_DECLINED';

export type OfferStatus =
  | 'ON_HOLD_HR'
  | 'OFFER_EXTENDED'
  | 'ACCEPTED_HIRED'
  | 'OFFER_DECLINED';

export interface PipelineStageConfig {
  id: string;
  key: StageKey;
  order: number;
  label: string;
  shortLabel: string;
  candidateAlias: string;
  anchorCategory: AnchorCategory;
  isBlindStage?: boolean;
  isTerminal?: boolean;
  isCustom?: boolean;
}

export interface PipelinePolicySettings {
  slaAmberDays: number;
  slaRedDays: number;
  delayedRejectionHours: number;
  delayedRejectionEnabled: boolean;
  autoCloseOnHeadcountFilled: boolean;
  blindScreeningEnabled: boolean;
  blindUnmaskStage: StageKey;
  releaseSkillGapOnRejection: boolean;
}

export interface JobRequisitionSummary {
  id: string;
  code: string;
  title: string;
  department: string;
  requirementVersion: number;
  status: 'PUBLISHED' | 'PAUSED' | 'CLOSED_FILLED' | 'CLOSED_CANCELLED';
  targetHeadcount: number;
  filledHeadcount: number;
  blindScreeningEnabled: boolean;
  blindUnmaskStage: StageKey;
  stageCounts: Record<StageKey, number>;
}

export interface StageHistoryEntry {
  id: string;
  applicationId: string;
  fromStage: StageKey | null;
  toStage: StageKey;
  actorName: string;
  actorRole: UserRole;
  actionType:
    | 'STAGE_TRANSITION'
    | 'RECOMMENDATION'
    | 'REJECTION'
    | 'REOPEN'
    | 'UNMASKED'
    | 'AI_MATCH'
    | 'SKILL_GAP'
    | 'INTERNAL_NOTE'
    | 'INTERVIEW'
    | 'SCORECARD'
    | 'HUMAN_OVERRIDE'
    | 'HIRING_DECISION'
    | 'OFFER';
  title?: string;
  note?: string;
  reasonCode?: RejectionReasonCode;
  transitionedAt: string;
}

export interface PillarBreakdown {
  skills: { score: number; weight: number; weighted: number; summary: string };
  experience: { score: number; weight: number; weighted: number; summary: string };
  domain: { score: number; weight: number; weighted: number; summary: string };
  education: { score: number; weight: number; weighted: number; summary: string };
}

export interface SkillGapItemView {
  skill: string;
  requirementType: 'Mandatory' | 'Preferred';
  targetLevel: string;
  statusLabel: string;
  statusType: 'MET' | 'MODERATE' | 'TRANSFERABLE' | 'CRITICAL';
}

export interface InternalHrNote {
  id: string;
  applicationId: string;
  authorName: string;
  authorRole: string;
  text: string;
  createdAt: string;
}

export interface HumanOverrideRecord {
  adjustedRating: string;
  reasonCode: string;
  justification: string;
  overriddenBy: string;
  overriddenAt: string;
}

export interface PanelistSignOff {
  id: string;
  name: string;
  role: string;
  recommendation: 'Strong Hire' | 'Hire' | 'Borderline' | 'No Hire';
  score: number;
  quote: string;
}

export interface JobOfferRecord {
  id: string;
  offerRef: string; // e.g. OFR-2026-011
  applicationId: string;
  jobId: string;
  jobCode: string;
  candidateName: string;
  candidateCode: string;
  roleGrade: string;
  issueDate: string | null;
  acceptanceDeadline: string | null;
  proposedStart: string;
  compensationBand: string;
  status: OfferStatus;
  notes: string;
}

export interface PipelineApplication {
  id: string;
  referenceCode: string;
  jobId: string;
  jobCode: string;
  candidateCode: string;
  candidateName: string;
  candidateEmail: string;
  location: string;
  educationSummary: string;
  cvSnapshotId: string;
  aiModelVersion: string;
  unmaskedDateLabel?: string;
  headline: string;
  experienceSummary: string;
  currentStage: StageKey;
  stageEnteredAt: string;
  daysInStage: number;
  isPiiUnmasked: boolean;
  matchScore: number;
  matchTier: MatchTier;
  aiConfidence: number;
  mandatorySkillsMet: number;
  mandatorySkillsTotal: number;
  criticalGaps: number;
  moderateGaps: number;
  minorGaps: number;
  readinessScore: number;
  readinessTier: ReadinessTier;
  pillarBreakdown: PillarBreakdown;
  executiveSummary: string;
  keyStrengths: string[];
  qualificationRisks: string[];
  skillGapItems: SkillGapItemView[];
  humanOverride?: HumanOverrideRecord;
  internalNotes: InternalHrNote[];
  panelRating?: number;
  panelScorecardsSubmitted?: number;
  panelScorecardsTotal?: number;
  panelSummary?: string;
  round1Summary?: string;
  round2Summary?: string;
  panelRecommendations?: { label: string; tone: 'emerald' | 'amber' | 'slate' }[];
  liveProbeBadge?: string;
  liveProbeTone?: 'emerald' | 'amber' | 'slate';
  panelists?: PanelistSignOff[];
  decisionApproved?: boolean;
  rejectionReasonCode?: RejectionReasonCode;
  rejectionReasonLabel?: string;
  closedDaysAgo?: number;
  version: number;
  skills: string[];
  tags: string[];
  history: StageHistoryEntry[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning' | 'error';
}
