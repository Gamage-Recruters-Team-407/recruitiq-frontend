import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { getDecisionProfile, resetMockEvaluationStore } from "../services";
import { EvaluationApiError } from "../types";

describe("DEV-16 Frontend Phase 5: Candidate Decision Profile (FR-EVL-008)", () => {
  beforeEach(() => {
    resetMockEvaluationStore();
  });

  it("keeps AI screening sections separate from Human Interview Panel score (no blended number)", async () => {
    const profile = await getDecisionProfile("app-c1042");
    assert.equal(profile.semantic_match?.source, "AI_SEMANTIC_MATCH");
    assert.equal(profile.ai_evaluation?.source, "AI_COMPETENCY_EVALUATION");
    assert.equal(profile.skill_gap?.source, "AI_SKILL_GAP");
    assert.equal(profile.human_interview_panel?.source, "HUMAN_INTERVIEW_PANEL");
    assert.equal(profile.human_interview_panel?.overall_panel_score, 4.2);
    assert.equal(profile.human_interview_panel?.scale_max, 5);
    assert.equal(profile.blind_mode_applied, true);
    assert.equal(profile.full_name, undefined);
  });

  it("supports pre-interview state where human_interview_panel is null", async () => {
    const preInterview = await getDecisionProfile("app-lowconf-01");
    assert.equal(preInterview.human_interview_panel, null);
    assert.equal(preInterview.ai_evaluation?.low_confidence_alert_flag, true);
  });

  it("blocks Interviewers and Candidates from Decision Profile with 403", async () => {
    await assert.rejects(
      () =>
        getDecisionProfile("app-c1042", {
          userId: "usr-int-01",
          name: "Tharushi Jayawardena",
          role: "INTERVIEWER",
          tenantId: "tenant-acme-001",
          assignedApplicationIds: ["app-c1042"],
        }),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 403,
    );

    await assert.rejects(
      () =>
        getDecisionProfile("app-c1042", {
          userId: "usr-cand-01",
          name: "Candidate User",
          role: "CANDIDATE",
          tenantId: "tenant-acme-001",
        }),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 403,
    );
  });
});
