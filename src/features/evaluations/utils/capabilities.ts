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

/**
 * Derives UI capabilities from the SRS §12.6 RBAC matrix.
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
        can_view_scorecard: true,
        can_view_questions: true,
        can_override: !isLocked,
        can_view_history: true,
        can_rescore: true,
        is_audit_view: false,
      };
    case "HIRING_MANAGER":
      return {
        can_view_scorecard: isAssigned,
        can_view_questions: isAssigned,
        can_override: isAssigned && !isLocked,
        can_view_history: isAssigned,
        can_rescore: false,
        is_audit_view: false,
      };
    case "INTERVIEWER":
      return {
        can_view_scorecard: isAssigned,
        can_view_questions: isAssigned,
        can_override: false,
        can_view_history: false,
        can_rescore: false,
        is_audit_view: false,
      };
    case "COMPANY_ADMIN":
      return {
        can_view_scorecard: true,
        can_view_questions: true,
        can_override: !isLocked,
        can_view_history: true,
        can_rescore: false,
        is_audit_view: false,
      };
    case "SUPER_ADMIN":
      return {
        can_view_scorecard: true,
        can_view_questions: false,
        can_override: false,
        can_view_history: true,
        can_rescore: false,
        is_audit_view: true,
      };
    case "CANDIDATE":
    default:
      return {
        can_view_scorecard: false,
        can_view_questions: false,
        can_override: false,
        can_view_history: false,
        can_rescore: false,
        is_audit_view: false,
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
