import { z } from "zod";
import {
  apiRequest,
} from "@/features/evaluations/services/client";
import {
  getApiBaseUrl,
  getEvaluationApiMode,
} from "@/features/evaluations/services/config";
import type { RequestActor } from "@/features/evaluations/services/mock-store";
import {
  EvaluationApiError,
  mapHttpStatusToError,
} from "@/features/evaluations/types";
import { getStoredAccessToken } from "@/features/auth/utils/session";
import {
  MOCK_PRE_APPLICATION_RESULT,
  MOCK_SKILL_GAP_REPORT,
} from "../mocks/skill-gap";
import {
  PreApplicationCheckRequestSchema,
  SkillGapAnalysisSchema,
  SkillGapReportSchema,
  type PreApplicationCheckRequest,
  type SkillGapAnalysis,
  type SkillGapReport,
} from "../types/skill-gap";

const delayMock = () => new Promise((resolve) => setTimeout(resolve, 220));

export async function getCandidateSkillGapReport(
  actor: RequestActor,
  signal?: AbortSignal,
): Promise<SkillGapReport | null> {
  requireRole(actor, "CANDIDATE");
  if (getEvaluationApiMode() === "mock") {
    await delayMock();
    return structuredClone(MOCK_SKILL_GAP_REPORT);
  }

  return getOrNull(
    "/candidates/me/skill-gap",
    actor,
    SkillGapReportSchema,
    signal,
    false,
  );
}

export async function getSkillGapReport(
  reportId: string,
  actor: RequestActor,
  signal?: AbortSignal,
): Promise<SkillGapReport | null> {
  if (getEvaluationApiMode() === "mock") {
    await delayMock();
    if (reportId !== MOCK_SKILL_GAP_REPORT.reportId) return null;
    if (actor.role === "CANDIDATE") {
      if (!MOCK_SKILL_GAP_REPORT.candidateVisibleAt) return null;
    } else if (!hasStaffReportAccess(MOCK_SKILL_GAP_REPORT, actor)) {
      return null;
    }
    return structuredClone(MOCK_SKILL_GAP_REPORT);
  }

  return getOrNull(
    `/skill-gap/reports/${encodeURIComponent(reportId)}`,
    actor,
    SkillGapReportSchema,
    signal,
    actor.role !== "CANDIDATE",
  );
}

export async function getApplicationSkillGapReport(
  applicationId: string,
  actor: RequestActor,
  signal?: AbortSignal,
): Promise<SkillGapReport | null> {
  requireStaff(actor);
  if (getEvaluationApiMode() === "mock") {
    await delayMock();
    return applicationId === MOCK_SKILL_GAP_REPORT.applicationId &&
      hasStaffReportAccess(MOCK_SKILL_GAP_REPORT, actor)
      ? structuredClone(MOCK_SKILL_GAP_REPORT)
      : null;
  }

  return getOrNull(
    `/applications/${encodeURIComponent(applicationId)}/skill-gap`,
    actor,
    SkillGapReportSchema,
    signal,
    true,
  );
}

export async function runPreApplicationCheck(
  input: PreApplicationCheckRequest,
  actor: RequestActor,
  signal?: AbortSignal,
): Promise<SkillGapAnalysis> {
  requireRole(actor, "CANDIDATE");
  const parsedInput = PreApplicationCheckRequestSchema.parse(input);
  if (getEvaluationApiMode() === "mock") {
    await delayMock();
    return SkillGapAnalysisSchema.parse(
      structuredClone(MOCK_PRE_APPLICATION_RESULT),
    );
  }

  return apiRequest(
    "/skill-gap/pre-application",
    SkillGapAnalysisSchema,
    {
      method: "POST",
      body: parsedInput,
      token: actor.token,
      signal,
    },
  );
}

export async function downloadSkillGapReport(
  reportId: string,
  actor: RequestActor,
): Promise<Blob> {
  if (getEvaluationApiMode() === "mock") {
    throw new Error("PDF export is available when the live API is enabled.");
  }

  const response = await fetch(
    `${getApiBaseUrl()}/skill-gap/reports/${encodeURIComponent(reportId)}/export`,
    {
      headers: {
        Accept: "application/pdf",
        ...(actor.token ?? getStoredAccessToken()
          ? {
              Authorization: `Bearer ${actor.token ?? getStoredAccessToken()}`,
            }
          : {}),
        ...(actor.role !== "CANDIDATE" && actor.tenantId
          ? { "x-tenant-id": actor.tenantId }
          : {}),
      },
      credentials: "include",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    let envelope: unknown = null;
    try {
      envelope = await response.json();
    } catch {
      envelope = null;
    }
    const parsedError = z
      .object({
        error: z.object({
          code: z.string().optional(),
          message: z.string().optional(),
          referenceId: z.string().optional(),
        }),
      })
      .safeParse(envelope);
    throw mapHttpStatusToError(
      response.status,
      parsedError.success
        ? {
            error: {
              code: parsedError.data.error.code ?? `HTTP_${response.status}`,
              message:
                parsedError.data.error.message ??
                "Unable to export the skill-gap report",
              referenceId:
                parsedError.data.error.referenceId ??
                `SG-EXPORT-${response.status}`,
            },
          }
        : null,
    );
  }

  return response.blob();
}

function requireRole(
  actor: RequestActor,
  expectedRole: RequestActor["role"],
): void {
  if (actor.role !== expectedRole) {
    throw mapHttpStatusToError(403);
  }
}

function requireStaff(actor: RequestActor): void {
  if (actor.role === "CANDIDATE") {
    throw mapHttpStatusToError(403);
  }
}

function hasStaffReportAccess(
  report: SkillGapReport,
  actor: RequestActor,
): boolean {
  if (actor.tenantId !== report.tenantId) return false;
  if (actor.role === "HIRING_MANAGER" || actor.role === "INTERVIEWER") {
    return Boolean(
      report.applicationId &&
        actor.assignedApplicationIds?.includes(report.applicationId),
    );
  }
  return (
    actor.role === "RECRUITER" ||
    actor.role === "COMPANY_ADMIN" ||
    actor.role === "SUPER_ADMIN"
  );
}

async function getOrNull<T>(
  path: string,
  actor: RequestActor,
  schema: z.ZodType<T>,
  signal: AbortSignal | undefined,
  includeTenant: boolean,
): Promise<T | null> {
  try {
    return await apiRequest(path, schema, {
      token: actor.token,
      tenantId: includeTenant ? actor.tenantId : null,
      signal,
    });
  } catch (error: unknown) {
    if (error instanceof EvaluationApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}
