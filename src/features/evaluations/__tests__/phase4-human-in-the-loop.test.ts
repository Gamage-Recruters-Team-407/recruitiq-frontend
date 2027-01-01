import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import {
  getEvaluationById,
  getEvaluationHistory,
  resetMockEvaluationStore,
  submitEvaluationOverride,
  updateSuggestedQuestion,
} from "../services";
import { EvaluationApiError } from "../types";

describe("DEV-16 Frontend Phase 4: Human-in-the-loop overrides, questions & history", () => {
  beforeEach(() => {
    resetMockEvaluationStore();
  });

  it("appends multiple overrides to history without ever mutating the AI baseline (BR-016)", async () => {
    const first = await submitEvaluationOverride("eval-c1042", {
      override_rating: "GOOD_FIT",
      reason_code: "DOMAIN_NUANCE_MISSED_BY_AI",
      commentary: "First review note.",
    });
    const second = await submitEvaluationOverride("eval-c1042", {
      override_rating: "STRONG_FIT",
      reason_code: "PORTFOLIO_STRONGER_THAN_CV",
      commentary: "Reviewed live Power BI portfolio.",
    });

    const evalAfter = await getEvaluationById("eval-c1042");
    assert.equal(evalAfter.composite_compatibility_score, 84.6);
    assert.equal(evalAfter.match_tier, "STRONG_FIT");
    assert.equal(evalAfter.latest_override?.override_id, second.override_id);

    const history = await getEvaluationHistory("eval-c1042");
    assert.equal(history.versions.length, 3);
    assert.equal(history.overrides.length, 2);
    assert.equal(history.overrides[0]?.override_id, second.override_id);
    assert.equal(history.overrides[1]?.override_id, first.override_id);
  });

  it("rejects missing or unknown reason codes with 400 validation error", async () => {
    await assert.rejects(
      () =>
        submitEvaluationOverride("eval-c1042", {
          override_rating: "HOLD",
          reason_code: "",
        }),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 400,
    );

    await assert.rejects(
      () =>
        submitEvaluationOverride("eval-c1042", {
          override_rating: "HOLD",
          reason_code: "MADE_UP_CODE",
        }),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 400,
    );
  });

  it("enforces §12.6 RBAC on overrides and history (Interviewer blocked, Super Admin audit-only)", async () => {
    const interviewer = {
      userId: "usr-int-01",
      name: "Tharushi Jayawardena",
      role: "INTERVIEWER" as const,
      tenantId: "tenant-acme-001",
      assignedApplicationIds: ["app-c1042"],
    };

    await assert.rejects(
      () =>
        submitEvaluationOverride(
          "eval-c1042",
          {
            override_rating: "GOOD_FIT",
            reason_code: "DOMAIN_NUANCE_MISSED_BY_AI",
          },
          interviewer,
        ),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 403,
    );

    await assert.rejects(
      () => getEvaluationHistory("eval-c1042", interviewer),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 403,
    );

    const superAdmin = {
      userId: "usr-sa-01",
      name: "Platform Auditor",
      role: "SUPER_ADMIN" as const,
      tenantId: "tenant-acme-001",
    };

    // Super Admin can audit history, cannot submit overrides
    const auditHistory = await getEvaluationHistory("eval-c1042", superAdmin);
    assert.equal(auditHistory.versions.length, 3);

    await assert.rejects(
      () =>
        submitEvaluationOverride(
          "eval-c1042",
          {
            override_rating: "HOLD",
            reason_code: "CV_OVERSTATED_ACTUAL_SKILL",
          },
          superAdmin,
        ),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 403,
    );
  });

  it("supports adopt, inline edit, and dismiss on suggested questions and blocks interviewer mutations", async () => {
    const edited = await updateSuggestedQuestion("eval-c1042", "q-c1042-2", {
      status: "EDITED",
      edited_text:
        "How would you schedule and monitor your Q4 Python forecasting notebook in Azure?",
    });
    assert.equal(edited.status, "EDITED");
    assert.match(edited.edited_text ?? "", /Azure/);

    const dismissed = await updateSuggestedQuestion("eval-c1042", "q-c1042-3", {
      status: "DISMISSED",
    });
    assert.equal(dismissed.status, "DISMISSED");

    await assert.rejects(
      () =>
        updateSuggestedQuestion(
          "eval-c1042",
          "q-c1042-4",
          { status: "ADOPTED" },
          {
            userId: "usr-int-01",
            name: "Tharushi Jayawardena",
            role: "INTERVIEWER",
            tenantId: "tenant-acme-001",
            assignedApplicationIds: ["app-c1042"],
          },
        ),
      (err: unknown) =>
        err instanceof EvaluationApiError && err.status === 403,
    );
  });
});
