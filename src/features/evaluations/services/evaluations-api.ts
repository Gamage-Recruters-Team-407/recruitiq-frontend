import { z } from "zod";
import {
  CandidateEvaluationSchema,
  DecisionProfileResponseSchema,
  EvaluationHistoryResponseSchema,
  EvaluationOverrideRecordSchema,
  JobRankingSummarySchema,
  RankedLeaderboardResponseSchema,
  RankingFiltersSchema,
  ReasonCodesResponseSchema,
  RescoreResponseSchema,
  SuggestedQuestionSchema,
  extractReasonCodes,
  type CandidateEvaluation,
  type DecisionProfileResponse,
  type EvaluationHistoryResponse,
  type EvaluationOverrideRecord,
  type JobRankingSummary,
  type OverrideRequest,
  type QuestionActionRequest,
  type RankedLeaderboardResponse,
  type RankingFilters,
  type ReasonCode,
  type RescoreResponse,
  type SuggestedQuestion,
} from "../types";
import { apiRequest } from "./client";
import { getDefaultTenantId, getEvaluationApiMode } from "./config";
import {
  mockGetDecisionProfile,
  mockGetEvaluation,
  mockGetEvaluationHistory,
  mockGetJobRankings,
  mockGetReasonCodes,
  mockListJobs,
  mockSubmitOverride,
  mockTriggerRescore,
  mockUpdateQuestion,
  type RequestActor,
} from "./mock-store";

function resolveTenantId(actor?: RequestActor): string {
  return actor?.tenantId || getDefaultTenantId();
}

function buildRankingQueryString(filters: RankingFilters): string {
  const resolved = RankingFiltersSchema.parse(filters);
  const params = new URLSearchParams();
  params.set("page", String(resolved.page));
  params.set("pageSize", String(resolved.pageSize));
  params.set("sort", resolved.sort);
  params.set("sortDir", resolved.sortDir);
  if (resolved.tier) params.set("tier", resolved.tier);
  if (resolved.minScore !== undefined) {
    params.set("minScore", String(resolved.minScore));
  }
  if (resolved.maxCriticalGaps !== undefined) {
    params.set("maxCriticalGaps", String(resolved.maxCriticalGaps));
  }
  if (resolved.confidence) params.set("confidence", resolved.confidence);
  if (resolved.stage) params.set("stage", resolved.stage);
  if (resolved.lowConfidenceOnly) params.set("lowConfidenceOnly", "true");
  if (resolved.search?.trim()) params.set("search", resolved.search.trim());
  return params.toString();
}

export async function listRankingJobs(
  actor?: RequestActor,
): Promise<JobRankingSummary[]> {
  if (getEvaluationApiMode() === "mock") {
    return mockListJobs(actor);
  }
  return apiRequest("/jobs?includeRankingStats=true", z.array(JobRankingSummarySchema), {
    token: actor?.token,
    tenantId: resolveTenantId(actor),
  });
}

export async function getJobRankings(
  jobId: string,
  filters: RankingFilters = {},
  actor?: RequestActor,
): Promise<RankedLeaderboardResponse> {
  if (getEvaluationApiMode() === "mock") {
    return mockGetJobRankings(jobId, filters, actor);
  }
  const qs = buildRankingQueryString(filters);
  return apiRequest(
    `/jobs/${encodeURIComponent(jobId)}/rankings?${qs}`,
    RankedLeaderboardResponseSchema,
    { token: actor?.token, tenantId: resolveTenantId(actor) },
  );
}

export async function getEvaluationById(
  evaluationId: string,
  actor?: RequestActor,
): Promise<CandidateEvaluation> {
  if (getEvaluationApiMode() === "mock") {
    return mockGetEvaluation(evaluationId, actor);
  }
  return apiRequest(
    `/evaluations/${encodeURIComponent(evaluationId)}`,
    CandidateEvaluationSchema,
    { token: actor?.token, tenantId: resolveTenantId(actor) },
  );
}

export async function getEvaluationHistory(
  evaluationId: string,
  actor?: RequestActor,
): Promise<EvaluationHistoryResponse> {
  if (getEvaluationApiMode() === "mock") {
    return mockGetEvaluationHistory(evaluationId, actor);
  }
  return apiRequest(
    `/evaluations/${encodeURIComponent(evaluationId)}/history`,
    EvaluationHistoryResponseSchema,
    { token: actor?.token, tenantId: resolveTenantId(actor) },
  );
}

export async function submitEvaluationOverride(
  evaluationId: string,
  payload: OverrideRequest,
  actor?: RequestActor,
): Promise<EvaluationOverrideRecord> {
  if (getEvaluationApiMode() === "mock") {
    return mockSubmitOverride(evaluationId, payload, actor);
  }
  return apiRequest(
    `/evaluations/${encodeURIComponent(evaluationId)}/override`,
    EvaluationOverrideRecordSchema,
    {
      method: "POST",
      body: payload,
      token: actor?.token,
      tenantId: resolveTenantId(actor),
    },
  );
}

export async function updateSuggestedQuestion(
  evaluationId: string,
  questionId: string,
  payload: QuestionActionRequest,
  actor?: RequestActor,
): Promise<SuggestedQuestion> {
  if (getEvaluationApiMode() === "mock") {
    return mockUpdateQuestion(evaluationId, questionId, payload, actor);
  }
  return apiRequest(
    `/evaluations/${encodeURIComponent(evaluationId)}/questions/${encodeURIComponent(questionId)}`,
    SuggestedQuestionSchema,
    {
      method: "PATCH",
      body: payload,
      token: actor?.token,
      tenantId: resolveTenantId(actor),
    },
  );
}

export async function getDecisionProfile(
  applicationId: string,
  actor?: RequestActor,
): Promise<DecisionProfileResponse> {
  if (getEvaluationApiMode() === "mock") {
    return mockGetDecisionProfile(applicationId, actor);
  }
  return apiRequest(
    `/applications/${encodeURIComponent(applicationId)}/assessment-summary`,
    DecisionProfileResponseSchema,
    { token: actor?.token, tenantId: resolveTenantId(actor) },
  );
}

export async function triggerJobRescore(
  jobId: string,
  actor?: RequestActor,
): Promise<RescoreResponse> {
  if (getEvaluationApiMode() === "mock") {
    return mockTriggerRescore(jobId, actor);
  }
  return apiRequest(
    `/jobs/${encodeURIComponent(jobId)}/rankings/rescore`,
    RescoreResponseSchema,
    {
      method: "POST",
      token: actor?.token,
      tenantId: resolveTenantId(actor),
    },
  );
}

export async function getOverrideReasonCodes(
  actor?: RequestActor,
): Promise<ReasonCode[]> {
  if (getEvaluationApiMode() === "mock") {
    return mockGetReasonCodes(actor);
  }
  const res = await apiRequest(
    "/evaluations/meta/reason-codes",
    ReasonCodesResponseSchema,
    { token: actor?.token },
  );
  return extractReasonCodes(res);
}
