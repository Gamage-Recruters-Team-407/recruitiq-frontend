"use client";

import { Button } from "@/components/ui";
import { cn } from "@/utils/cn";
import type { CvParsingStatus } from "../types/cv";
import type { UploadError, UploadPhase } from "../hooks/useCvUpload";
import { formatFileSize } from "../utils/fileValidation";
import { AlertIcon, CheckIcon, FileIcon, LoaderIcon, LockIcon, SparkIcon, XIcon } from "./CvIcons";
import styles from "./CvUpload.module.css";

type ChipState = "waiting" | "active" | "done" | "failed";

interface UploadChecklistProps {
  file: File;
  versionName: string;
  isPrimary: boolean;
  phase: UploadPhase;
  progress: number;
  fileChecked: boolean;
  status: CvParsingStatus | null;
  error: UploadError | null;
  onRetry?: () => void;
}

const TYPE_ERRORS = ["UNSUPPORTED_FILE_TYPE", "FILE_EMPTY_OR_CORRUPT", "PASSWORD_PROTECTED"];

function Chip({ state, label, lock }: { state: ChipState; label: string; lock?: boolean }) {
  return (
    <li
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
        state === "done" && "bg-success/10 text-success-text",
        state === "active" && "bg-primary/10 text-primary",
        state === "failed" && "bg-error/10 text-error-text",
        state === "waiting" && "bg-surface-secondary text-secondary-foreground",
      )}
    >
      {state === "done" ? (
        lock ? <LockIcon width={12} height={12} /> : <CheckIcon width={12} height={12} />
      ) : state === "active" ? (
        <LoaderIcon width={12} height={12} className="motion-safe:animate-spin" />
      ) : state === "failed" ? (
        <XIcon width={12} height={12} />
      ) : null}
      {label}
    </li>
  );
}

const SECTIONS = [
  { label: "Work experience", tone: "text-[#14B8A6]" },
  { label: "Education", tone: "text-primary" },
  { label: "Skills", tone: "text-[#8B5CF6]" },
];

export function UploadChecklist(props: UploadChecklistProps) {
  const { file, phase, progress, fileChecked, status, error } = props;

  const typeFailed = !!error && TYPE_ERRORS.includes(error.code);
  const sizeFailed = error?.code === "FILE_TOO_LARGE";
  const scanFailed = error?.code === "MALWARE_DETECTED";
  const saved = phase === "processing" || phase === "done";
  const uploading = phase === "uploading";
  const reading = status === "QUEUED" || status === "PROCESSING";
  const ext = (file.name.split(".").pop() || "FILE").slice(0, 4).toUpperCase();

  const chips = (
    <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-live="polite">
      <Chip state={typeFailed ? "failed" : fileChecked ? "done" : "active"} label={typeFailed ? "File not accepted" : ext === "DOCX" ? "DOCX" : "PDF"} />
      <Chip state={sizeFailed ? "failed" : fileChecked ? "done" : "waiting"} label="Under 10 MB" />
      <Chip
        state={scanFailed ? "failed" : saved ? "done" : uploading ? "active" : "waiting"}
        label={scanFailed ? "Scan failed" : "Scan passed"}
      />
      <Chip state={saved ? "done" : uploading ? "active" : "waiting"} label="Encrypted" lock />
    </ul>
  );

  return (
    <div className="space-y-4">
      {saved ? (
        /* File row with a mini page that is scanned while AI reads it */
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-secondary" aria-hidden>
            <div className="mx-2 mt-3 h-1 w-3/4 rounded bg-slate-300" />
            <div className="mx-2 mt-1.5 h-1 w-4/5 rounded bg-slate-200" />
            <div className="mx-2 mt-1.5 h-1 w-3/5 rounded bg-slate-200" />
            <div className="mx-2 mt-1.5 h-1 w-3/4 rounded bg-slate-200" />
            <span className="absolute bottom-1.5 right-1.5 rounded bg-white px-1 text-[9px] font-bold text-secondary-foreground">{ext}</span>
            {reading && <div className={styles.scanline} style={{ height: 2 }} />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-foreground">{file.name}</p>
            <p className="text-xs text-secondary-foreground">
              {formatFileSize(file.size)} · {props.versionName}
              {props.isPrimary && <span className="font-semibold text-primary"> · Primary</span>}
            </p>
            {chips}
          </div>
        </div>
      ) : (
        /* Before it is saved the file is already shown above, so only show progress + checks */
        <div>
          <div className="flex items-center justify-between text-xs text-secondary-foreground">
            <span>{phase === "error" ? "Not uploaded" : uploading ? "Uploading…" : "Checking file…"}</span>
            {phase !== "error" && <span>{progress}%</span>}
          </div>
          <div
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-secondary"
            role="progressbar"
            aria-label="Upload progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className={cn("h-full rounded-full motion-safe:transition-all", phase === "error" ? "bg-error" : "bg-primary")}
              style={{ width: `${phase === "error" ? 100 : progress}%` }}
            />
          </div>
          {chips}
        </div>
      )}

      {error && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl bg-error/10 p-4 text-error-text">
          <AlertIcon width={20} height={20} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Upload didn&apos;t finish</p>
            <p className="mt-0.5 text-sm">{error.message}</p>
          </div>
          {props.onRetry && (
            <Button size="sm" variant="danger" onClick={props.onRetry}>
              Try again
            </Button>
          )}
        </div>
      )}

      {reading && (
        <div className="rounded-2xl bg-[#8B5CF6]/10 p-4 sm:p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-[#5B21B6]">
            <SparkIcon width={16} height={16} />
            {status === "QUEUED" ? "Your CV is in the queue" : "AI is reading your CV"}
          </p>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {SECTIONS.map((s) => (
              <li key={s.label} className="rounded-xl bg-surface p-3">
                <FileIcon width={16} height={16} className={s.tone} aria-hidden />
                <p className="mt-1.5 text-xs font-medium text-foreground">{s.label}</p>
                <div className={cn("mt-2 h-1.5 rounded-full bg-[#8B5CF6]/15", styles.shimmerTrack)} aria-hidden>
                  <div className={styles.shimmerBar} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-[#6D28D9]">You can leave this page. It keeps going in the background.</p>
        </div>
      )}
    </div>
  );
}