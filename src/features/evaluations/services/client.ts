import type { ZodType } from "zod";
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
  signal?: AbortSignal;
}

/**
 * Typed HTTP client for the RecruitIQ Express API.
 * - Never calls the Python AI service or external LLM providers directly.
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
  if (options.token) {
    headers["Authorization"] = `Bearer ${options.token}`;
  }

  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
    cache: "no-store",
  });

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
