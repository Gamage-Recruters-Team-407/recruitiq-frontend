import type { CvFileType } from "../types/cv";
import { CvApiError } from "./cvErrors";

export const MAX_CV_SIZE_MB = 10;
export const MAX_CV_SIZE_BYTES = MAX_CV_SIZE_MB * 1024 * 1024;

export const CV_ACCEPT =
  ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function typeFromName(name: string): CvFileType | null {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "PDF";
  if (lower.endsWith(".docx")) return "DOCX";
  return null;
}

// Reads the first bytes of the file: PDF starts with "%PDF", DOCX (zip) with "PK\x03\x04".
// The backend checks this again; this only gives the user a fast answer.
async function typeFromBytes(file: File): Promise<CvFileType | null> {
  const bytes = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return "PDF";
  if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) return "DOCX";
  return null;
}

/** Throws CvApiError when the file can't be uploaded; returns the detected type when it can. */
export async function validateCvFile(file: File): Promise<CvFileType> {
  const byName = typeFromName(file.name);
  if (!byName) {
    throw new CvApiError(
      "UNSUPPORTED_FILE_TYPE",
      `"${file.name}" isn't a PDF or DOCX. Please choose another file.`,
    );
  }
  if (file.size === 0) {
    throw new CvApiError(
      "FILE_EMPTY_OR_CORRUPT",
      "This file is empty. Try saving it again and re-uploading.",
    );
  }
  if (file.size > MAX_CV_SIZE_BYTES) {
    throw new CvApiError(
      "FILE_TOO_LARGE",
      `This file is ${formatFileSize(file.size)}. The limit is ${MAX_CV_SIZE_MB} MB.`,
    );
  }
  const byBytes = await typeFromBytes(file);
  if (byBytes !== byName) {
    throw new CvApiError(
      "FILE_EMPTY_OR_CORRUPT",
      `"${file.name}" doesn't look like a real ${byName} file. Try saving it again and re-uploading.`,
    );
  }
  return byName;
}