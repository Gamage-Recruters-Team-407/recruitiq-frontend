import {
  PipelineStageConfig,
  RejectionReasonCode,
  SlaStatus,
  StageKey,
} from './types';

export const DEFAULT_PIPELINE_STAGES: PipelineStageConfig[] = [
  {
    id: 'stg-1',
    key: 'APPLIED',
    order: 1,
    label: 'Applied',
    shortLabel: 'Applied',
    candidateAlias: 'Application Received',
    anchorCategory: 'ENTRY',
    isBlindStage: true,
  },
  {
    id: 'stg-2',
    key: 'AI_SCREENED',
    order: 2,
    label: 'AI Screened',
    shortLabel: 'AI Screened',
    candidateAlias: 'Under Review',
    anchorCategory: 'ACTIVE_REVIEW',
    isBlindStage: true,
  },
  {
    id: 'stg-3',
    key: 'SHORTLISTED',
    order: 3,
    label: 'Shortlisted',
    shortLabel: 'Shortlisted',
    candidateAlias: 'Shortlisted',
    anchorCategory: 'ACTIVE_REVIEW',
  },
  {
    id: 'stg-4',
    key: 'TECHNICAL_ASSESSMENT',
    order: 4,
    label: 'Technical Assessment',
    shortLabel: 'Tech Assessment',
    candidateAlias: 'Assessment in Progress',
    anchorCategory: 'ACTIVE_REVIEW',
  },
  {
    id: 'stg-5',
    key: 'INTERVIEW_SCHEDULED',
    order: 5,
    label: 'Interview Scheduled',
    shortLabel: 'Interview Sched.',
    candidateAlias: 'Interview Scheduled',
    anchorCategory: 'INTERVIEW',
  },
  {
    id: 'stg-6',
    key: 'INTERVIEW_COMPLETED',
    order: 6,
    label: 'Interview Completed',
    shortLabel: 'Interview Done',
    candidateAlias: 'Interview Under Review',
    anchorCategory: 'INTERVIEW',
  },
  {
    id: 'stg-7',
    key: 'OFFER_EXTENDED',
    order: 7,
    label: 'Offer Extended',
    shortLabel: 'Offer Extended',
    candidateAlias: 'Offer Extended',
    anchorCategory: 'INTERVIEW',
  },
  {
    id: 'stg-8',
    key: 'HIRED',
    order: 8,
    label: 'Hired',
    shortLabel: 'Hired',
    candidateAlias: 'Hired / Offer Accepted',
    anchorCategory: 'TERMINAL_SUCCESS',
    isTerminal: true,
  },
  {
    id: 'stg-9',
    key: 'REJECTED',
    order: 9,
    label: 'Rejected',
    shortLabel: 'Rejected',
    candidateAlias: 'Not Selected',
    anchorCategory: 'TERMINAL_NON_HIRE',
    isTerminal: true,
  },
  {
    id: 'stg-10',
    key: 'WITHDRAWN',
    order: 10,
    label: 'Withdrawn',
    shortLabel: 'Withdrawn',
    candidateAlias: 'Withdrawn by Candidate',
    anchorCategory: 'TERMINAL_NON_HIRE',
    isTerminal: true,
  },
];

/**
 * SRS Section 15.4: Valid Application Pipeline Status Transitions
 */
export const PERMITTED_TRANSITIONS: Record<StageKey, StageKey[]> = {
  APPLIED: ['AI_SCREENED', 'SHORTLISTED', 'REJECTED', 'WITHDRAWN'],
  AI_SCREENED: ['SHORTLISTED', 'REJECTED', 'WITHDRAWN'],
  SHORTLISTED: [
    'TECHNICAL_ASSESSMENT',
    'INTERVIEW_SCHEDULED',
    'REJECTED',
    'WITHDRAWN',
  ],
  TECHNICAL_ASSESSMENT: ['INTERVIEW_SCHEDULED', 'REJECTED', 'WITHDRAWN'],
  INTERVIEW_SCHEDULED: ['INTERVIEW_COMPLETED', 'REJECTED', 'WITHDRAWN'],
  INTERVIEW_COMPLETED: [
    'INTERVIEW_SCHEDULED',
    'OFFER_EXTENDED',
    'REJECTED',
    'WITHDRAWN',
  ],
  OFFER_EXTENDED: ['HIRED', 'REJECTED', 'WITHDRAWN'],
  HIRED: [],
  REJECTED: [], // Reopen handled explicitly via reopen flow while requisition is Published
  WITHDRAWN: [],
};

export const REOPEN_RESTORE_STAGES: StageKey[] = [
  'AI_SCREENED',
  'SHORTLISTED',
  'TECHNICAL_ASSESSMENT',
  'INTERVIEW_SCHEDULED',
];

export const REJECTION_REASON_OPTIONS: {
  code: RejectionReasonCode;
  label: string;
}[] = [
  { code: 'CRITICAL_TECHNICAL_SKILL_GAP', label: 'Critical Technical Skill Gap' },
  { code: 'INSUFFICIENT_EXPERIENCE_DEPTH', label: 'Insufficient Experience Depth' },
  {
    code: 'ROLE_FILLED_BY_HIGHER_FIT_FINALIST',
    label: 'Role Filled by Higher-Fit Finalist',
  },
  {
    code: 'COMPENSATION_LOCATION_MISMATCH',
    label: 'Compensation / Location Mismatch',
  },
  {
    code: 'DID_NOT_PASS_TECHNICAL_INTERVIEW',
    label: 'Did Not Pass Technical Interview',
  },
  { code: 'OFFER_DECLINED', label: 'Offer Declined by Candidate' },
];

export function getStageConfig(key: StageKey): PipelineStageConfig {
  return (
    DEFAULT_PIPELINE_STAGES.find((s) => s.key === key) ??
    DEFAULT_PIPELINE_STAGES[0]
  );
}

export function isValidTransition(from: StageKey, to: StageKey): boolean {
  return PERMITTED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getSlaStatus(daysInStage: number, isTerminal?: boolean): SlaStatus {
  if (isTerminal) return 'OK';
  if (daysInStage >= 10) return 'OVERDUE';
  if (daysInStage >= 5) return 'AMBER';
  return 'OK';
}

export function willTriggerUnmask(
  isCurrentlyUnmasked: boolean,
  blindScreeningEnabled: boolean,
  unmaskStage: StageKey,
  targetStage: StageKey
): boolean {
  if (!blindScreeningEnabled || isCurrentlyUnmasked) return false;
  const unmaskOrder = getStageConfig(unmaskStage).order;
  const targetOrder = getStageConfig(targetStage).order;
  return (
    targetOrder >= unmaskOrder &&
    targetStage !== 'REJECTED' &&
    targetStage !== 'WITHDRAWN'
  );
}

export function formatMatchTierLabel(score: number): string {
  if (score >= 80) return 'Strong';
  if (score >= 65) return 'Good';
  if (score >= 45) return 'Partial';
  return 'Low';
}
