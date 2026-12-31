import type {
  DimensionScale,
  EvaluationCapabilities,
  UserRole,
} from "../types";

export interface RoleCapabilityOptions {
  /** Whether the user is assigned to this job/application (applies to HIRING_MANAGER and INTERVIEWER). */
  isAssigned?: boolean;
  /** Whether the evaluation is locked after a final hiring decision (§12.7). */
  isLocked?: boolean;
}

const AUTH_ROLE_TO_EVALUATION_ROLE: Readonly<Record<string, UserRole>> = {
  // DEV-04 Auth UserRole values
  JOB_SEEKER: "CANDIDATE",
  HR_MANAGER: "RECRUITER",
  HIRING_MANAGER: "HIRING_MANAGER",
  INTERVIEWER: "INTERVIEWER",
  ADMIN: "COMPANY_ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
  // Canonical SRS §12.6 ActorRole aliases
  CANDIDATE: "CANDIDATE",
  RECRUITER: "RECRUITER",
  COMPANY_ADMIN: "COMPANY_ADMIN",
};

/**
 * Maps DEV-04 JWT/session roles (`HR_MANAGER`, `ADMIN`, `JOB_SEEKER`, etc.)
 * to canonical SRS §12.6 DEV-16 evaluation roles (`RECRUITER`, `COMPANY_ADMIN`, `CANDIDATE`).
 * Fails closed (`null`) on unknown roles. Matches backend `evaluations.rbac.ts` 1:1.
 */
export function mapAuthRoleToEvaluationRole(
  role: string | null | undefined,
): UserRole | null {
  if (!role || typeof role !== "string") {
    return null;
  }
  const normalized = role.trim().toUpperCase();
  return AUTH_ROLE_TO_EVALUATION_ROLE[normalized] ?? null;
}

const ROLE_DISPLAY_LABELS: Readonly<Record<UserRole, string>> = {
  RECRUITER: "HR Manager / Recruiter",
  HIRING_MANAGER: "Hiring Manager",
  INTERVIEWER: "Interviewer",
  COMPANY_ADMIN: "Company Admin",
  SUPER_ADMIN: "Super Admin",
  CANDIDATE: "Job Seeker",
};

export function formatRoleDisplayLabel(role: UserRole): string {
  return ROLE_DISPLAY_LABELS[role] ?? role.replace(/_/g, " ");
}

/**
 * Derives UI capabilities from the SRS §12.6 RBAC matrix (aligned 1:1 with backend `evaluations.rbac.ts`).
 * NOTE: Hiding controls in the UI is for usability only — the Express API enforces
 * the real access control and returns 403/404 server-side.
 */
export function getRoleCapabilities(
  role: UserRole,
  options: RoleCapabilityOptions = {},
): EvaluationCapabilities {
  const isAssigned = options.isAssigned ?? true;
  const isLocked = options.isLocked ?? false;

  switch (role) {
    case "RECRUITER":
      return {
        can_view_leaderboard: true,
        can_view_scorecard: true,
        can_view_questions: true,
        can_edit_questions: true,
        can_override: !isLocked,
        can_view_history: true,
        can_view_decision_profile: true,
        can_rescore: true,
        is_audit_view: false,
        is_audit_only: false,
      };
    case "HIRING_MANAGER":
      return {
        can_view_leaderboard: isAssigned,
        can_view_scorecard: isAssigned,
        can_view_questions: isAssigned,
        can_edit_questions: isAssigned,
        can_override: isAssigned && !isLocked,
        can_view_history: isAssigned,
        can_view_decision_profile: isAssigned,
        can_rescore: false,
        is_audit_view: false,
        is_audit_only: false,
      };
    case "INTERVIEWER":
      return {
        can_view_leaderboard: false,
        can_view_scorecard: isAssigned,
        can_view_questions: isAssigned,
        can_edit_questions: false,
        can_override: false,
        can_view_history: false,
        can_view_decision_profile: false,
        can_rescore: false,
        is_audit_view: false,
        is_audit_only: false,
      };
    case "COMPANY_ADMIN":
      return {
        can_view_leaderboard: true,
        can_view_scorecard: true,
        can_view_questions: true,
        can_edit_questions: false,
        can_override: !isLocked,
        can_view_history: true,
        can_view_decision_profile: false,
        can_rescore: false,
        is_audit_view: false,
        is_audit_only: false,
      };
    case "SUPER_ADMIN":
      return {
        can_view_leaderboard: false,
        can_view_scorecard: true,
        can_view_questions: false,
        can_edit_questions: false,
        can_override: false,
        can_view_history: true,
        can_view_decision_profile: false,
        can_rescore: false,
        is_audit_view: true,
        is_audit_only: true,
      };
    case "CANDIDATE":
    default:
      return {
        can_view_leaderboard: false,
        can_view_scorecard: false,
        can_view_questions: false,
        can_edit_questions: false,
        can_override: false,
        can_view_history: false,
        can_view_decision_profile: false,
        can_rescore: false,
        is_audit_view: false,
        is_audit_only: false,
      };
  }
}

export function formatDimensionScore(
  score: number,
  scale: DimensionScale,
): string {
  if (scale === "1_5") {
    const converted = Math.max(1, Math.min(5, 1 + (score / 100) * 4));
    return `${converted.toFixed(1)} / 5`;
  }
  return `${Math.round(score)} / 100`;
}

export function formatConfidencePercent(confidence: number): string {
  return `${Math.round(confidence * 100)}%`;
}
