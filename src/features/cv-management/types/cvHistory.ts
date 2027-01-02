// Types for the CV version history page (SRS FR-CND-006).
// GET /api/cv/:id/versions
import type { CvDocument, CvFileType } from "./cv";
import type { ParsedProfile } from "./cvReview";

export type CvHistoryEventType = "UPLOADED" | "PARSED" | "PARSE_FAILED" | "DRAFT_SAVED" | "VERIFIED" | "APPLIED";

export interface CvHistoryEvent {
  type: CvHistoryEventType;
  at: string; // ISO date
  confidence?: number | null; // PARSED
  snapshotId?: string | null; // APPLIED
  jobTitle?: string | null; // APPLIED
  companyName?: string | null; // APPLIED
}

/** A locked copy of this CV, made when it was sent with an application. Never changes. */
export interface CvSnapshotSummary {
  id: string;
  createdAt: string; // when the application was submitted
  versionName: string; // the CV name at that moment
  originalFileName: string;
  fileType: CvFileType;
  verifiedAt: string;
  skillCount: number;
  experienceCount: number;
  source: "APPLICATION" | "BULK_INGESTION";
  application: {
    id: string;
    reference: string | null; // e.g. APP-2026-009412 (DEV-13)
    jobTitle: string | null; // filled in by DEV-13 when available
    companyName: string | null;
  } | null;
}

export interface CvHistory {
  cv: CvDocument;
  events: CvHistoryEvent[]; // newest first
  snapshots: CvSnapshotSummary[]; // newest first
  /** True when the CV's verified data changed after the newest locked copy was made. */
  changedSinceLastSnapshot: boolean;
}

/** GET /api/cv/snapshots/:id -> one locked copy with the details as they were when it was sent. */
export interface CvSnapshotDetail extends CvSnapshotSummary {
  cvDocumentId: string;
  profile: ParsedProfile;
}