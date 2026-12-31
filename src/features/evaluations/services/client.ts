import type { ZodType } from "zod";
import { getStoredAccessToken } from "../../auth/utils/session";
import {
  clearEvaluationAuthSession,
  refreshEvaluationAuthSession,
} from "../utils/auth-bridge";
import {
  ApiErrorEnvelopeSchema,
  EvaluationApiError,
  mapHttpStatusToError,
} from "../types";
import { getApiBaseUrl } from "./config";

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  token?: string | null;
  tenantId?: string | null;
  signal?: AbortSignal;
  /** Internal guard to prevent infinite refresh loops on 401. */
  _retriedAfterRefresh?: boolean;
}

/**
 * Typed HTTP client for the RecruitIQ Express API.
 * - Never calls the Python AI service or external LLM providers directly.
 * - Attaches DEV-04 Bearer JWT and tenant context (`x-tenant-id`) with credentials.
 * - Attempts one silent refresh via `POST /api/auth/refresh` on 401 before clearing session.
 * - Maps SRS §24.3 error envelopes to EvaluationApiError.
 * - Validates every response at the boundary with Zod to catch contract drift early.
 */
export async function apiRequest<T>(
  path: string,
  schema: ZodType<T>,
  options: ApiRequestOptions = {},
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const resolvedToken = options.token ?? getStoredAccessToken();
  if (resolvedToken) {
    headers["Authorization"] = `Bearer ${resolvedToken}`;
  }
  if (options.tenantId) {
    headers["x-tenant-id"] = options.tenantId;
  }

  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    method: options.method ?? "GET",
    headers,
    credentials: "include",
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
    cache: "no-store",
  });

  if (
    response.status === 401 &&
    !options._retriedAfterRefresh &&
    typeof window !== "undefined"
  ) {
    const refreshed = await refreshEvaluationAuthSession();
    if (refreshed) {
      return apiRequest(path, schema, {
        ...options,
        token: refreshed.accessToken,
        _retriedAfterRefresh: true,
      });
    }
    clearEvaluationAuthSession();
  }

  const text = await response.text();
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (!response.ok) {
    const parsedEnvelope = ApiErrorEnvelopeSchema.safeParse(json);
    throw mapHttpStatusToError(
      response.status,
      parsedEnvelope.success ? parsedEnvelope.data : null,
    );
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new EvaluationApiError({
      status: response.status,
      code: "CONTRACT_DRIFT",
      message: `API response for ${normalizedPath} failed schema validation: ${parsed.error.message}`,
      referenceId: `DRIFT-${Date.now().toString(36).toUpperCase()}`,
      kind: "CONTRACT_DRIFT",
      userMessage:
        "Unexpected data format received from the server. Please refresh or contact support.",
    });
  }

  return parsed.data;
}
