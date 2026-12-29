import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { getEvaluationById, resetMockEvaluationStore } from "../services";
import { EvaluationApiError } from "../types";
import { formatDimensionScore } from "../utils";

describe("DEV-16 Frontend Phase 3: Evaluation detail, evidence, confidence & RBAC", () => {
  beforeEach(() => {
    resetMockEvaluationStore();
  });

  it("loads Candidate #C-1042 with 6 rubric dimensions, <=5 strengths, evidence refs, and NOT_EVIDENCED_IN_CV", async () => {
    const evalData = await getEvaluationById("eval-c1042");
    assert.equal(evalData.dimension_scores_json.length, 6);
    assert.ok(evalData.strengths_json.length <= 5);
    assert.ok(evalData.dimension_scores_json[0]!.evidence_refs.length > 0);
    assert.ok(
      evalData.proficiency_inferences_json.some(
        (p) => p.evidence_status === "NOT_EVIDENCED_IN_CV",
      ),
    );
    assert.equal(
      formatDimensionScore(evalData.dimension_scores_json[0]!.score, "0_100"),
      "88 / 100",
    );
    assert.equal(
      formatDimensionScore(evalData.dimension_scores_json[0]!.score, "1_5"),
      "4.5 / 5",
    );
  });

  it("exposes fallback semantic score and CV preview when narrative generation fails (§12.7)", async () => {
    const fallback = await getEvaluationById("eval-fallback");
    assert.equal(fallback.status, "FALLBACK_COMPLETED");
    assert.equal(fallback.executive_summary, null);
    assert.equal(fallback.composite_compatibility_score, 68.0);
    assert.equal(fallback.rank_components_json.penalty_cap_applied, true);
    assert.ok(fallback.fallback_cv_preview && fallback.fallback_cv_preview.length > 20);
  });

  it("enforces Super Admin audit-only mode, Interviewer assignment, and cross-tenant 404 (§12.6)", async () => {
    const auditView = await getEvaluationById("eval-c1042", {
      userId: "usr-sa-01",
      name: "Platform Auditor",
      role: "SUPER_ADMIN",
      tenantId: "tenant-acme-001",
    });
    assert.equal(auditView.capabilities?.is_audit_view, true);
    assert.equal(auditView.capabilities?.can_view_questions, false);
    assert.equal(auditView.suggested_questions_json.length, 0);

    // Unassigned interviewer receives 403
    await assert.rejects(
      () =>
        getEvaluationById("eval-low-confidence", {
          userId: "usr-int-01",
          name: "Tharushi Jayawardena",
          role: "INTERVIEWER",
          tenantId: "tenant-acme-001",
          assignedApplicationIds: ["app-c1042"],
        }),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 403,
    );

    // Cross-tenant ID probe returns 404 (not 403)
    await assert.rejects(
      () =>
        getEvaluationById("eval-c1042", {
          userId: "usr-other-01",
          name: "Other Tenant Recruiter",
          role: "RECRUITER",
          tenantId: "tenant-other-999",
        }),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 404,
    );
  });

  it("keeps low-confidence alert separate from compatibility score and masks strict blind academic info", async () => {
    const lowConf = await getEvaluationById("eval-low-confidence");
    assert.equal(lowConf.low_confidence_alert_flag, true);
    assert.equal(lowConf.confidence_band, "LOW");
    assert.ok(lowConf.confidence_reasons.length >= 2);
    assert.equal(lowConf.composite_compatibility_score, 72.4);

    const strictBlind = await getEvaluationById("eval-blind-strict");
    assert.equal(strictBlind.blind_mode_applied, true);
    assert.equal(strictBlind.academic_masked, true);
    assert.equal(strictBlind.institution, undefined);
    assert.equal(strictBlind.graduation_year, undefined);
  });
});
