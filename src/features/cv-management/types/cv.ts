// Types for DEV-08 CV Upload, Verification & Document Management.

// AI parsing lifecycle (SRS 8.4)
export type CvParsingStatus =
  | "QUEUED" // file saved, waiting for the AI parser
  | "PROCESSING" // AI is reading the CV
  | "PENDING_REVIEW" // AI finished, candidate must check the data
  | "PARTIAL" // AI finished, but some sections had low confidence
  | "VERIFIED" // candidate confirmed the data
  | "FAILED"; // file could not be read

export type CvFileType = "PDF" | "DOCX";

export interface CvDocument {
  id: string;
  versionName: string;
  originalFileName: string;
  fileType: CvFileType;
  fileSize: number; // bytes
  isPrimary: boolean;
  parsingStatus: CvParsingStatus;
  confidence: number | null; // 0.00 - 1.00
  status?: "ACTIVE" | "ARCHIVED";
  usedInApplications?: number; // applications that use this CV (their snapshot keeps a locked copy)
  ocrUsed?: boolean | null; // true when the CV was a scanned PDF
  createdAt: string;
  updatedAt: string;
}

export interface CvStatus {
  id: string;
  parsingStatus: CvParsingStatus;
  confidence: number | null;
  errorMessage?: string | null;
  updatedAt: string;
}

export interface CvListResult {
  items: CvDocument[]; // active versions (count toward the limit)
  archived?: CvDocument[];
  limit: number; // max active versions (e.g. 5)
}

export interface UploadCvInput {
  file: File;
  versionName: string;
  isPrimary: boolean;
}

export type CvErrorCode =
  | "UNSUPPORTED_FILE_TYPE"
  | "FILE_TOO_LARGE"
  | "FILE_EMPTY_OR_CORRUPT"
  | "PASSWORD_PROTECTED"
  | "MALWARE_DETECTED"
  | "VERSION_LIMIT_REACHED"
  | "DUPLICATE_CV"
  | "VERSION_NAME_REQUIRED"
  | "NETWORK_ERROR"
  | "UNKNOWN";

// Backend response shape: { success, message, data }
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}