import {
  MOCK_DECISION_PROFILES,
  MOCK_EVALUATIONS,
  MOCK_HISTORIES,
  MOCK_JOBS,
  MOCK_REASON_CODES,
  filterAndPaginateRows,
  getMockRowsForJob,
} from "../mocks";
import {
  CandidateEvaluationSchema,
  DecisionProfileResponseSchema,
  EvaluationHistoryResponseSchema,
  EvaluationOverrideRecordSchema,
  JobRankingSummarySchema,
  OverrideRequestSchema,
  QuestionActionRequestSchema,
  RankedLeaderboardResponseSchema,
  ReasonCodesResponseSchema,
  RescoreResponseSchema,
  RankingFiltersSchema,
  SuggestedQuestionSchema,
  mapHttpStatusToError,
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
  type UserRole,
} from "../types";
import { getRoleCapabilities } from "../utils/capabilities";

export interface RequestActor {
  userId: string;
  name: string;
  role: UserRole;
  tenantId: string;
  token?: string | null;
  assignedApplicationIds?: string[];
}

const DEFAULT_ACTOR: RequestActor = {
  userId: "usr-rec-01",
  name: "Dewshan Perera",
  role: "RECRUITER",
  tenantId: "tenant-acme-001",
  token: "mock-jwt-recruiter",
};

interface MockState {
  evaluations: Record<string, CandidateEvaluation>;
  histories: Record<string, EvaluationHistoryResponse>;
  jobs: JobRankingSummary[];
  overrideCounter: number;
}

function createInitialState(): MockState {
  return {
    evaluations: structuredClone(MOCK_EVALUATIONS),
    histories: structuredClone(MOCK_HISTORIES),
    jobs: structuredClone(MOCK_JOBS),
    overrideCounter: 100,
  };
}

let state: MockState = createInitialState();

export function resetMockEvaluationStore(): void {
  state = createInitialState();
}

function isAssignedToActor(
  actor: RequestActor,
  applicationId: string,
): boolean {
  if (actor.role !== "HIRING_MANAGER" && actor.role !== "INTERVIEWER") {
    return true;
  }
  if (!actor.assignedApplicationIds) return true;
  return actor.assignedApplicationIds.includes(applicationId);
}

export function mockListJobs(actor: RequestActor = DEFAULT_ACTOR): JobRankingSummary[] {
  const capabilities = getRoleCapabilities(actor.role);
  if (!capabilities.can_view_leaderboard) {
    throw mapHttpStatusToError(403);
  }
  return state.jobs.map((job) => JobRankingSummarySchema.parse(job));
}

export function mockGetJobRankings(
  jobId: string,
  filters: RankingFilters = {},
  actor: RequestActor = DEFAULT_ACTOR,
): RankedLeaderboardResponse {
  const capabilities = getRoleCapabilities(actor.role);
  if (!capabilities.can_view_leaderboard) {
    throw mapHttpStatusToError(403);
  }
  const job = state.jobs.find((j) => j.job_id === jobId);
  if (!job) {
    throw mapHttpStatusToError(404);
  }

  const resolved = RankingFiltersSchema.parse(filters);
  const allRows = getMockRowsForJob(jobId).filter((row) =>
    isAssignedToActor(actor, row.application_id),
  );
  const { items, total_count, total_pages } = filterAndPaginateRows(
    allRows,
    resolved,
  );

  return RankedLeaderboardResponseSchema.parse({
    job_id: job.job_id,
    job_title: job.job_title,
    department: job.department,
    location: job.location,
    requirement_version: job.requirement_version,
    scoring_weights: job.scoring_weights,
    blind_mode_active: job.blind_mode_active,
    unmask_stage: job.unmask_stage,
    outdated_benchmark_count: job.outdated_benchmark_count,
    last_scored_at: job.last_scored_at,
    page: resolved.page,
    page_size: resolved.pageSize,
    total_count,
    total_pages,
    items,
  });
}

export function mockGetEvaluation(
  evaluationId: string,
  actor: RequestActor = DEFAULT_ACTOR,
): CandidateEvaluation {
  if (actor.role === "CANDIDATE") {
    throw mapHttpStatusToError(403);
  }
  const found = state.evaluations[evaluationId];
  if (!found || found.tenant_id !== actor.tenantId) {
    // SRS §12.6 / §22.3: 404 for unknown or cross-tenant IDs
    throw mapHttpStatusToError(404);
  }
  const assigned = isAssignedToActor(actor, found.application_id);
  const capabilities = getRoleCapabilities(actor.role, {
    isAssigned: assigned,
    isLocked: found.locked_at !== null,
  });
  if (!capabilities.can_view_scorecard) {
    throw mapHttpStatusToError(403);
  }

  const copy = structuredClone(found);
  copy.capabilities = capabilities;
  if (!capabilities.can_view_questions) {
    // Super Admin audit-only view does not receive suggested questions (§12.6)
    copy.suggested_questions_json = [];
  }
  return CandidateEvaluationSchema.parse(copy);
}

export function mockGetEvaluationHistory(
  evaluationId: string,
  actor: RequestActor = DEFAULT_ACTOR,
): EvaluationHistoryResponse {
  const evaluation = state.evaluations[evaluationId];
  if (!evaluation || evaluation.tenant_id !== actor.tenantId) {
    throw mapHttpStatusToError(404);
  }
  const assigned = isAssignedToActor(actor, evaluation.application_id);
  const capabilities = getRoleCapabilities(actor.role, {
    isAssigned: assigned,
    isLocked: evaluation.locked_at !== null,
  });
  if (!capabilities.can_view_history) {
    throw mapHttpStatusToError(403);
  }

  const history = state.histories[evaluationId] ?? {
    evaluation_id: evaluation.evaluation_id,
    application_id: evaluation.application_id,
    job_id: evaluation.job_id,
    job_title: evaluation.job_title,
    candidate_label: evaluation.candidate_label,
    ...(evaluation.full_name ? { full_name: evaluation.full_name } : {}),
    blind_mode_applied: evaluation.blind_mode_applied,
    versions: [
      {
        evaluation_id: evaluation.evaluation_id,
        evaluation_version: evaluation.evaluation_version,
        trigger: "INITIAL" as const,
        trigger_label: "Initial evaluation",
        status: evaluation.status,
        composite_compatibility_score: evaluation.composite_compatibility_score,
        match_tier: evaluation.match_tier,
        evaluation_confidence: evaluation.evaluation_confidence,
        cv_snapshot_id: evaluation.cv_snapshot_id,
        requirement_version: evaluation.requirement_version,
        scoring_policy_version: evaluation.scoring_policy_version,
        prompt_model_version: evaluation.prompt_model_version,
        created_at: evaluation.created_at,
      },
    ],
    overrides: evaluation.latest_override
      ? [
          {
            ...evaluation.latest_override,
            evaluation_id: evaluation.evaluation_id,
            tenant_id: evaluation.tenant_id,
          },
        ]
      : [],
  };

  return EvaluationHistoryResponseSchema.parse(history);
}

export function mockSubmitOverride(
  evaluationId: string,
  payload: OverrideRequest,
  actor: RequestActor = DEFAULT_ACTOR,
): EvaluationOverrideRecord {
  const parsedInput = OverrideRequestSchema.safeParse(payload);
  if (!parsedInput.success) {
    throw mapHttpStatusToError(400, {
      error: {
        code: "VALIDATION_ERROR",
        message: parsedInput.error.issues[0]?.message ?? "Invalid override input",
        referenceId: "MOCK-VAL-400",
      },
    });
  }

  const evaluation = state.evaluations[evaluationId];
  if (!evaluation || evaluation.tenant_id !== actor.tenantId) {
    throw mapHttpStatusToError(404);
  }

  if (evaluation.locked_at !== null) {
    // SRS §12.7: locked after final hiring decision
    throw mapHttpStatusToError(409);
  }

  const assigned = isAssignedToActor(actor, evaluation.application_id);
  const capabilities = getRoleCapabilities(actor.role, {
    isAssigned: assigned,
    isLocked: false,
  });
  if (!capabilities.can_override) {
    throw mapHttpStatusToError(403);
  }

  const reason = MOCK_REASON_CODES.find(
    (rc) => rc.code === parsedInput.data.reason_code,
  );
  if (!reason) {
    throw mapHttpStatusToError(400, {
      error: {
        code: "INVALID_REASON_CODE",
        message: `Unknown reason code: ${parsedInput.data.reason_code}`,
        referenceId: "MOCK-RC-400",
      },
    });
  }
  if (reason.requires_commentary && !parsedInput.data.commentary?.trim()) {
    throw mapHttpStatusToError(400, {
      error: {
        code: "VALIDATION_ERROR",
        message: "Written commentary is mandatory for this reason code.",
        referenceId: "MOCK-RC-COMMENT-400",
      },
    });
  }

  state.overrideCounter += 1;
  const now = new Date().toISOString();
  const record: EvaluationOverrideRecord = EvaluationOverrideRecordSchema.parse({
    override_id: `ovr-mock-${state.overrideCounter}`,
    evaluation_id: evaluation.evaluation_id,
    tenant_id: evaluation.tenant_id,
    override_rating: parsedInput.data.override_rating,
    reason_code: reason.code,
    reason_label: reason.label,
    commentary: parsedInput.data.commentary?.trim() || null,
    overridden_by: actor.userId,
    overridden_by_name: actor.name,
    actor_role: actor.role,
    overridden_at: now,
    audit_log_id: `aud-mock-${state.overrideCounter}`,
  });

  // Preserve original AI baseline untouched; only update denormalised override cache & append to history
  evaluation.human_override_flag = true;
  evaluation.latest_override = {
    override_id: record.override_id,
    override_rating: record.override_rating,
    reason_code: record.reason_code,
    reason_label: record.reason_label,
    commentary: record.commentary,
    overridden_by: record.overridden_by,
    overridden_by_name: record.overridden_by_name,
    actor_role: record.actor_role,
    overridden_at: record.overridden_at,
    audit_log_id: record.audit_log_id,
  };

  const existingHistory = state.histories[evaluationId];
  if (existingHistory) {
    existingHistory.overrides = [record, ...existingHistory.overrides];
  }

  return record;
}

export function mockUpdateQuestion(
  evaluationId: string,
  questionId: string,
  payload: QuestionActionRequest,
  actor: RequestActor = DEFAULT_ACTOR,
): SuggestedQuestion {
  const parsed = QuestionActionRequestSchema.parse(payload);
  const evaluation = state.evaluations[evaluationId];
  if (!evaluation || evaluation.tenant_id !== actor.tenantId) {
    throw mapHttpStatusToError(404);
  }
  if (actor.role !== "RECRUITER" && actor.role !== "HIRING_MANAGER") {
    throw mapHttpStatusToError(403);
  }
  const question = evaluation.suggested_questions_json.find(
    (q) => q.id === questionId,
  );
  if (!question) {
    throw mapHttpStatusToError(404);
  }

  question.status = parsed.status;
  if (parsed.edited_text !== undefined) {
    question.edited_text = parsed.edited_text;
  }
  question.updated_at = new Date().toISOString();
  return SuggestedQuestionSchema.parse(question);
}

export function mockGetDecisionProfile(
  applicationId: string,
  actor: RequestActor = DEFAULT_ACTOR,
): DecisionProfileResponse {
  const assigned = isAssignedToActor(actor, applicationId);
  const capabilities = getRoleCapabilities(actor.role, { isAssigned: assigned });
  if (!capabilities.can_view_decision_profile) {
    throw mapHttpStatusToError(403);
  }
  const profile = MOCK_DECISION_PROFILES[applicationId];
  if (!profile) {
    throw mapHttpStatusToError(404);
  }
  return DecisionProfileResponseSchema.parse(profile);
}

export function mockTriggerRescore(
  jobId: string,
  actor: RequestActor = DEFAULT_ACTOR,
): RescoreResponse {
  const capabilities = getRoleCapabilities(actor.role);
  if (!capabilities.can_rescore) {
    throw mapHttpStatusToError(403);
  }
  const job = state.jobs.find((j) => j.job_id === jobId);
  if (!job) {
    throw mapHttpStatusToError(404);
  }

  const queued = Math.max(job.outdated_benchmark_count, 1);
  job.outdated_benchmark_count = 0;
  job.last_scored_at = new Date().toISOString();

  return RescoreResponseSchema.parse({
    job_id: job.job_id,
    queued_count: queued,
    requirement_version: job.requirement_version,
    triggered_at: job.last_scored_at,
  });
}

export function mockGetReasonCodes(
  actor: RequestActor = DEFAULT_ACTOR,
): ReasonCode[] {
  if (actor.role === "CANDIDATE") {
    throw mapHttpStatusToError(403);
  }
  const parsed = ReasonCodesResponseSchema.parse({
    version: "1.0.0",
    items: MOCK_REASON_CODES,
  });
  return "items" in parsed ? parsed.items : parsed.reason_codes;
}
