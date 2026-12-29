import { z } from "zod";

/**
 * SRS §24.3 standardized error envelope
 */
export const ApiErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
    referenceId: z.string().min(1),
  }),
});
export type ApiErrorEnvelope = z.infer<typeof ApiErrorEnvelopeSchema>;

export type EvaluationErrorKind =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "LOCKED_CONFLICT"
  | "RATE_LIMITED"
  | "VALIDATION_ERROR"
  | "SERVER_ERROR"
  | "CONTRACT_DRIFT";

export class EvaluationApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly referenceId: string;
  public readonly kind: EvaluationErrorKind;
  public readonly userMessage: string;

  constructor(params: {
    status: number;
    code: string;
    message: string;
    referenceId: string;
    kind: EvaluationErrorKind;
    userMessage: string;
  }) {
    super(params.message);
    this.name = "EvaluationApiError";
    this.status = params.status;
    this.code = params.code;
    this.referenceId = params.referenceId;
    this.kind = params.kind;
    this.userMessage = params.userMessage;
  }
}

export function mapHttpStatusToError(
  status: number,
  envelope?: ApiErrorEnvelope | null,
): EvaluationApiError {
  const code = envelope?.error.code ?? `HTTP_${status}`;
  const referenceId =
    envelope?.error.referenceId ?? `REF-${status}-${Date.now().toString(36).toUpperCase()}`;
  const rawMessage = envelope?.error.message ?? `Request failed with status ${status}`;

  switch (status) {
    case 400:
      return new EvaluationApiError({
        status,
        code,
        message: rawMessage,
        referenceId,
        kind: "VALIDATION_ERROR",
        userMessage: rawMessage,
      });
    case 401:
      return new EvaluationApiError({
        status,
        code,
        message: rawMessage,
        referenceId,
        kind: "UNAUTHORIZED",
        userMessage: "Your session has expired. Please sign in again.",
      });
    case 403:
      return new EvaluationApiError({
        status,
        code,
        message: rawMessage,
        referenceId,
        kind: "FORBIDDEN",
        userMessage: "You don't have access to this candidate.",
      });
    case 404:
      return new EvaluationApiError({
        status,
        code,
        message: rawMessage,
        referenceId,
        kind: "NOT_FOUND",
        userMessage: "The requested evaluation or job could not be found.",
      });
    case 409:
      return new EvaluationApiError({
        status,
        code,
        message: rawMessage,
        referenceId,
        kind: "LOCKED_CONFLICT",
        userMessage:
          "This evaluation is locked because the hiring decision is final.",
      });
    case 429:
      return new EvaluationApiError({
        status,
        code,
        message: rawMessage,
        referenceId,
        kind: "RATE_LIMITED",
        userMessage: "Too many requests. Please wait a moment and try again.",
      });
    default:
      return new EvaluationApiError({
        status,
        code,
        message: rawMessage,
        referenceId,
        kind: "SERVER_ERROR",
        userMessage: `Something went wrong. Please try again. (Reference ID: ${referenceId})`,
      });
  }
}
