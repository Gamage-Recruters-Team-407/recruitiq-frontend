import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import {
  CandidateEvaluationSchema,
  DecisionProfileResponseSchema,
  EvaluationApiError,
  EvaluationHistoryResponseSchema,
  JobRankingSummarySchema,
  RankedLeaderboardResponseSchema,
  ReasonCodesResponseSchema,
  mapHttpStatusToError,
} from "../types";
import {
  MOCK_DECISION_PROFILES,
  MOCK_EVALUATIONS,
  MOCK_HISTORIES,
  MOCK_JOBS,
  MOCK_REASON_CODES,
  getScale2000LeaderboardRows,
} from "../mocks";
import {
  getDecisionProfile,
  getEvaluationById,
  getEvaluationHistory,
  getJobRankings,
  getOverrideReasonCodes,
  listRankingJobs,
  resetMockEvaluationStore,
  submitEvaluationOverride,
  triggerJobRescore,
  updateSuggestedQuestion,
} from "../services";
import {
  formatConfidencePercent,
  formatDimensionScore,
  getRoleCapabilities,
} from "../utils";

describe("DEV-16 Frontend Phase 1: Contract schemas & SRS fixtures", () => {
  beforeEach(() => {
    resetMockEvaluationStore();
  });

  it("validates every job fixture against JobRankingSummarySchema (incl. BR-004 weights = 100%)", () => {
    assert.ok(MOCK_JOBS.length >= 3);
    for (const job of MOCK_JOBS) {
      const parsed = JobRankingSummarySchema.parse(job);
      const sum =
        parsed.scoring_weights.skills +
        parsed.scoring_weights.experience +
        parsed.scoring_weights.domain +
        parsed.scoring_weights.education;
      assert.equal(sum, 100);
    }
  });

  it("validates every CandidateEvaluation fixture against CandidateEvaluationSchema", () => {
    const expectedIds = [
      "eval-c1042",
      "eval-normal-unmasked",
      "eval-blind-strict",
      "eval-low-confidence",
      "eval-sparse-cv",
      "eval-fallback",
      "eval-outdated",
      "eval-locked",
    ];
    for (const id of expectedIds) {
      const raw = MOCK_EVALUATIONS[id];
      assert.ok(raw, `Missing fixture ${id}`);
      const parsed = CandidateEvaluationSchema.parse(raw);
      assert.equal(parsed.evaluation_id, id);
    }
  });

  it("reproduces SRS worked example Candidate #C-1042 with composite 84.6%", () => {
    const c1042 = CandidateEvaluationSchema.parse(MOCK_EVALUATIONS["eval-c1042"]);
    assert.equal(c1042.candidate_label, "Candidate #C-1042");
    assert.equal(c1042.composite_compatibility_score, 84.6);
    assert.equal(c1042.match_tier, "STRONG_FIT");
    assert.equal(c1042.dimension_scores_json.length, 6);
    assert.ok(
      c1042.proficiency_inferences_json.some(
        (p) => p.evidence_status === "NOT_EVIDENCED_IN_CV",
      ),
    );
  });

  it("enforces zero PII in blind-mode fixtures (AC-015)", () => {
    const blind = CandidateEvaluationSchema.parse(
      MOCK_EVALUATIONS["eval-blind-strict"],
    );
    assert.equal(blind.blind_mode_applied, true);
    assert.equal(blind.academic_masked, true);
    assert.equal(blind.full_name, undefined);
    assert.equal(blind.email, undefined);
    assert.equal(blind.phone, undefined);
    assert.equal(blind.institution, undefined);
    assert.equal(blind.graduation_year, undefined);
  });

  it("validates history, decision profile, and reason-code fixtures", () => {
    ReasonCodesResponseSchema.parse({ reason_codes: MOCK_REASON_CODES });
    for (const history of Object.values(MOCK_HISTORIES)) {
      EvaluationHistoryResponseSchema.parse(history);
    }
    for (const profile of Object.values(MOCK_DECISION_PROFILES)) {
      DecisionProfileResponseSchema.parse(profile);
    }
  });

  it("generates a deterministic 2,000-row leaderboard and paginates/filters server-side", async () => {
    const rows = getScale2000LeaderboardRows();
    assert.equal(rows.length, 2000);

    const page1 = await getJobRankings("job-scale-2000", {
      page: 1,
      pageSize: 25,
      tier: "STRONG_FIT",
    });
    RankedLeaderboardResponseSchema.parse(page1);
    assert.equal(page1.items.length, 25);
    assert.ok(page1.total_count > 25);
    assert.ok(page1.items.every((r) => r.match_tier === "STRONG_FIT"));
  });

  it("preserves immutable AI baseline on override, appends to history, and blocks locked evaluations (409)", async () => {
    const before = await getEvaluationById("eval-c1042");
    assert.equal(before.human_override_flag, false);
    assert.equal(before.composite_compatibility_score, 84.6);

    const override = await submitEvaluationOverride("eval-c1042", {
      override_rating: "GOOD_FIT",
      reason_code: "DOMAIN_NUANCE_MISSED_BY_AI",
      commentary: "Verified domain specifics during recruiter call.",
    });
    assert.equal(override.override_rating, "GOOD_FIT");

    const after = await getEvaluationById("eval-c1042");
    assert.equal(after.composite_compatibility_score, 84.6);
    assert.equal(after.human_override_flag, true);
    assert.equal(after.latest_override?.override_id, override.override_id);

    const history = await getEvaluationHistory("eval-c1042");
    assert.equal(history.overrides.length, 1);
    assert.equal(history.overrides[0]?.override_id, override.override_id);

    // Locked evaluation rejects override with 409 LOCKED_CONFLICT
    await assert.rejects(
      () =>
        submitEvaluationOverride("eval-locked", {
          override_rating: "HOLD",
          reason_code: "CV_OVERSTATED_ACTUAL_SKILL",
        }),
      (err: unknown) =>
        err instanceof EvaluationApiError &&
        err.status === 409 &&
        err.kind === "LOCKED_CONFLICT",
    );
  });

  it("supports question actions, decision profile, reason codes, rescore, and RBAC matrix (§12.6)", async () => {
    const updatedQ = await updateSuggestedQuestion("eval-c1042", "q-c1042-2", {
      status: "ADOPTED",
    });
    assert.equal(updatedQ.status, "ADOPTED");

    const jobs = await listRankingJobs();
    assert.equal(jobs.length, 3);

    const reasonCodes = await getOverrideReasonCodes();
    assert.equal(reasonCodes.length, 9);

    const profile = await getDecisionProfile("app-c1042");
    assert.equal(profile.human_interview_panel?.overall_panel_score, 4.2);

    const rescore = await triggerJobRescore("job-bi-analyst");
    assert.equal(rescore.job_id, "job-bi-analyst");
    assert.ok(rescore.queued_count >= 1);

    // RBAC checks
    assert.equal(getRoleCapabilities("RECRUITER").can_rescore, true);
    assert.equal(getRoleCapabilities("HIRING_MANAGER").can_rescore, false);
    assert.equal(getRoleCapabilities("INTERVIEWER").can_override, false);
    assert.equal(getRoleCapabilities("INTERVIEWER").can_view_history, false);
    assert.equal(getRoleCapabilities("SUPER_ADMIN").is_audit_view, true);
    assert.equal(getRoleCapabilities("SUPER_ADMIN").can_view_questions, false);
    assert.equal(getRoleCapabilities("CANDIDATE").can_view_scorecard, false);

    // Formatting helpers
    assert.equal(formatDimensionScore(88, "0_100"), "88 / 100");
    assert.equal(formatDimensionScore(75, "1_5"), "4.0 / 5");
    assert.equal(formatConfidencePercent(0.91), "91%");

    // HTTP status error mapping
    assert.equal(mapHttpStatusToError(401).kind, "UNAUTHORIZED");
    assert.equal(mapHttpStatusToError(403).kind, "FORBIDDEN");
    assert.equal(mapHttpStatusToError(404).kind, "NOT_FOUND");
    assert.equal(mapHttpStatusToError(409).kind, "LOCKED_CONFLICT");
    assert.equal(mapHttpStatusToError(429).kind, "RATE_LIMITED");
    assert.equal(mapHttpStatusToError(500).kind, "SERVER_ERROR");
  });
});
