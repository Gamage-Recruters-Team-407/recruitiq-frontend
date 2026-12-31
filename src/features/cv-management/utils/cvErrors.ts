import { AxiosError } from "axios";
import type { CvErrorCode } from "../types/cv";

export class CvApiError extends Error {
  code: CvErrorCode;
  status: number;

  constructor(code: CvErrorCode, message: string, status = 0) {
    super(message);
    this.name = "CvApiError";
    this.code = code;
    this.status = status;
  }
}

const KNOWN_CODES: CvErrorCode[] = [
  "UNSUPPORTED_FILE_TYPE",
  "FILE_TOO_LARGE",
  "FILE_EMPTY_OR_CORRUPT",
  "PASSWORD_PROTECTED",
  "MALWARE_DETECTED",
  "VERSION_LIMIT_REACHED",
  "DUPLICATE_CV",
  "VERSION_NAME_REQUIRED",
  "NETWORK_ERROR",
];

// Turns any error (axios, our own, unknown) into a CvApiError
export function toCvApiError(err: unknown): CvApiError {
  if (err instanceof CvApiError) return err;

  if (err instanceof AxiosError) {
    if (!err.response) {
      return new CvApiError(
        "NETWORK_ERROR",
        "Cannot reach RecruitIQ server. Check your connection and try again.",
      );
    }
    const data = err.response.data as { code?: string; message?: string } | undefined;
    const code = KNOWN_CODES.includes(data?.code as CvErrorCode)
      ? (data?.code as CvErrorCode)
      : "UNKNOWN";
    return new CvApiError(
      code,
      data?.message ||
        (err.response.status === 404
          ? "The CV service isn't available yet (404). Check that the backend is running the latest code."
          : `Upload failed (error ${err.response.status}). Please try again.`),
      err.response.status,
    );
  }

  if (err instanceof Error) return new CvApiError("UNKNOWN", err.message);
  return new CvApiError("UNKNOWN", "Something went wrong. Please try again.");
}