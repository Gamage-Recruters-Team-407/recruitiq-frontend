import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
  getDecisionProfile,
  getEvaluationById,
  getJobRankings,
  getOverrideReasonCodes,
  listRankingJobs,
  resetMockEvaluationStore,
  submitEvaluationOverride,
} from "../services";
import {
  EvaluationApiError,
  ReasonCodesResponseSchema,
  extractReasonCodes,
} from "../types";
import {
  formatRoleDisplayLabel,
  getRoleCapabilities,
  mapAuthRoleToEvaluationRole,
} from "../utils/capabilities";

describe("DEV-16 Frontend Phase 6: DEV-04 Auth Role Mapping & Backend RBAC Parity", () => {
  beforeEach(() => {
    resetMockEvaluationStore();
  });

  it("maps every DEV-04 UserRole and canonical SRS ActorRole accurately and fails closed on unknown values", () => {
    assert.equal(mapAuthRoleToEvaluationRole("HR_MANAGER"), "RECRUITER");
    assert.equal(mapAuthRoleToEvaluationRole("HIRING_MANAGER"), "HIRING_MANAGER");
    assert.equal(mapAuthRoleToEvaluationRole("ADMIN"), "COMPANY_ADMIN");
    assert.equal(mapAuthRoleToEvaluationRole("INTERVIEWER"), "INTERVIEWER");
    assert.equal(mapAuthRoleToEvaluationRole("SUPER_ADMIN"), "SUPER_ADMIN");
    assert.equal(mapAuthRoleToEvaluationRole("JOB_SEEKER"), "CANDIDATE");

    // Case-insensitive and whitespace-safe
    assert.equal(mapAuthRoleToEvaluationRole(" hr_manager "), "RECRUITER");
    assert.equal(mapAuthRoleToEvaluationRole("admin"), "COMPANY_ADMIN");

    // Unknown or empty roles fail closed
    assert.equal(mapAuthRoleToEvaluationRole("UNKNOWN_ROLE"), null);
    assert.equal(mapAuthRoleToEvaluationRole(""), null);
    assert.equal(mapAuthRoleToEvaluationRole(null), null);
    assert.equal(mapAuthRoleToEvaluationRole(undefined), null);

    // Display labels
    assert.equal(formatRoleDisplayLabel("RECRUITER"), "HR Manager / Recruiter");
    assert.equal(formatRoleDisplayLabel("COMPANY_ADMIN"), "Company Admin");
  });

  it("matches backend SRS §12.6 RBAC capabilities across all 6 system roles", () => {
    const hr = getRoleCapabilities("RECRUITER");
    assert.equal(hr.can_view_leaderboard, true);
    assert.equal(hr.can_view_scorecard, true);
    assert.equal(hr.can_view_questions, true);
    assert.equal(hr.can_edit_questions, true);
    assert.equal(hr.can_override, true);
    assert.equal(hr.can_view_history, true);
    assert.equal(hr.can_view_decision_profile, true);
    assert.equal(hr.can_rescore, true);

    const hm = getRoleCapabilities("HIRING_MANAGER");
    assert.equal(hm.can_view_leaderboard, true);
    assert.equal(hm.can_edit_questions, true);
    assert.equal(hm.can_view_decision_profile, true);
    assert.equal(hm.can_rescore, false);

    const ca = getRoleCapabilities("COMPANY_ADMIN");
    assert.equal(ca.can_view_leaderboard, true);
    assert.equal(ca.can_view_scorecard, true);
    assert.equal(ca.can_view_questions, true);
    assert.equal(ca.can_edit_questions, false);
    assert.equal(ca.can_override, true);
    assert.equal(ca.can_view_history, true);
    assert.equal(ca.can_view_decision_profile, false);
    assert.equal(ca.can_rescore, false);

    const interviewer = getRoleCapabilities("INTERVIEWER");
    assert.equal(interviewer.can_view_leaderboard, false);
    assert.equal(interviewer.can_view_scorecard, true);
    assert.equal(interviewer.can_view_questions, true);
    assert.equal(interviewer.can_edit_questions, false);
    assert.equal(interviewer.can_override, false);
    assert.equal(interviewer.can_view_history, false);
    assert.equal(interviewer.can_view_decision_profile, false);

    const sa = getRoleCapabilities("SUPER_ADMIN");
    assert.equal(sa.can_view_leaderboard, false);
    assert.equal(sa.can_view_scorecard, true);
    assert.equal(sa.can_view_questions, false);
    assert.equal(sa.can_override, false);
    assert.equal(sa.can_view_history, true);
    assert.equal(sa.is_audit_view, true);
    assert.equal(sa.is_audit_only, true);

    const candidate = getRoleCapabilities("CANDIDATE");
    assert.equal(candidate.can_view_leaderboard, false);
    assert.equal(candidate.can_view_scorecard, false);
    assert.equal(candidate.can_view_history, false);
  });

  it("enforces leaderboard, scorecard, decision-profile, and reason-code parity in mock store", async () => {
    const interviewer = {
      userId: "usr-int-01",
      name: "Interviewer User",
      role: "INTERVIEWER" as const,
      tenantId: "tenant-acme-001",
      assignedApplicationIds: ["app-c1042"],
    };

    // Interviewer blocked from leaderboard & job list, allowed on assigned scorecard
    await assert.rejects(
      () => listRankingJobs(interviewer),
      (err: unknown) => err instanceof EvaluationApiError && err.status === 403,
    );
    await assert.rejects(
      () => getJobRankings("job-bi-analyst", {}, interviewer),
      (err: unknown) => err instanceof EvaluationApiError && err.status === 403,
    );
    const assignedScorecard = await getEvaluationById("eval-c1042", interviewer);
    assert.equal(assignedScorecard.evaluation_id, "eval-c1042");

    // Company Admin blocked from Decision Profile (matches backend VIEW_ASSESSMENT_SUMMARY: DENIED)
    const companyAdmin = {
      userId: "usr-ca-01",
      name: "Admin User",
      role: "COMPANY_ADMIN" as const,
      tenantId: "tenant-acme-001",
    };
    await assert.rejects(
      () => getDecisionProfile("app-c1042", companyAdmin),
      (err: unknown) => err instanceof EvaluationApiError && err.status === 403,
    );

    // Backend live /api/evaluations/meta/reason-codes format (`{ version, items }`) parses cleanly
    const liveBackendPayload = {
      version: "1.0.0",
      items: [
        {
          code: "OTHER_DOCUMENTED_RATIONALE",
          label: "Other documented rationale",
          description: "Objective rationale outside standard categories.",
          requires_commentary: true,
          active: true,
        },
      ],
    };
    const parsed = ReasonCodesResponseSchema.parse(liveBackendPayload);
    assert.equal(extractReasonCodes(parsed).length, 1);

    // OTHER_DOCUMENTED_RATIONALE requires non-empty commentary
    const codes = await getOverrideReasonCodes();
    assert.equal(codes.length, 9);
    await assert.rejects(
      () =>
        submitEvaluationOverride("eval-c1042", {
          override_rating: "HOLD",
          reason_code: "OTHER_DOCUMENTED_RATIONALE",
        }),
      (err: unknown) => err instanceof EvaluationApiError && err.status === 400,
    );
  });
});
