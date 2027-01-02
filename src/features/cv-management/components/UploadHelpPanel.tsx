import Link from "next/link";
import { Card } from "@/components/ui";
import { cn } from "@/utils/cn";
import type { CvDocument, CvErrorCode, CvParsingStatus } from "../types/cv";
import { AlertIcon, FileIcon, LockIcon, XIcon } from "./CvIcons";

const STATUS_TEXT: Record<CvParsingStatus, { text: string; tone: string }> = {
  QUEUED: { text: "In queue", tone: "text-[#7C3AED]" },
  PROCESSING: { text: "AI reading", tone: "text-[#7C3AED]" },
  PENDING_REVIEW: { text: "Needs your review", tone: "text-warning-text" },
  PARTIAL: { text: "Needs your review", tone: "text-warning-text" },
  VERIFIED: { text: "Verified", tone: "text-success-text" },
  FAILED: { text: "Couldn't read", tone: "text-error-text" },
};

function StarIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="#F59E0B" aria-label="Primary CV" role="img">
      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
    </svg>
  );
}

const PROBLEMS: { codes: CvErrorCode[]; title: string; fix: string; icon: typeof LockIcon }[] = [
  { codes: ["PASSWORD_PROTECTED"], title: "Password-protected PDF", fix: "Remove the password, or upload a DOCX.", icon: LockIcon },
  { codes: ["UNSUPPORTED_FILE_TYPE"], title: "Not a PDF or DOCX", fix: "Save your CV as PDF or DOCX first.", icon: XIcon },
  { codes: ["FILE_EMPTY_OR_CORRUPT"], title: "Empty or damaged file", fix: "Open it, save it again, re-upload.", icon: AlertIcon },
  { codes: ["FILE_TOO_LARGE"], title: "Bigger than 10 MB", fix: "Export a smaller PDF.", icon: FileIcon },
  { codes: ["VERSION_LIMIT_REACHED"], title: "5 versions already saved", fix: "Archive or delete one in My CVs.", icon: FileIcon },
];

interface UploadHelpPanelProps {
  cvs: CvDocument[] | null;
  activeError?: CvErrorCode | null;
  showProblems?: boolean; // hidden once the file is uploaded
}

export function UploadHelpPanel({ cvs, activeError, showProblems = true }: UploadHelpPanelProps) {
  return (
    <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Your CV shelf</h2>
          <Link href="/candidate/cv-management" className="text-xs font-semibold text-primary hover:underline">
            View all
          </Link>
        </div>

        {cvs === null ? (
          <p className="mt-3 text-sm text-secondary-foreground">Loading your CVs…</p>
        ) : cvs.length === 0 ? (
          <p className="mt-3 text-sm text-secondary-foreground">No CVs yet. Your first one will be your primary CV.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {cvs.map((cv) => {
              const s = STATUS_TEXT[cv.parsingStatus];
              return (
                <li key={cv.id} className="flex items-center gap-3 py-2.5">
                  <span
                    className={cn(
                      "flex h-9 w-7 shrink-0 items-center justify-center rounded-md",
                      cv.fileType === "DOCX" ? "bg-primary/10 text-primary" : "bg-error/10 text-error-text",
                    )}
                  >
                    <FileIcon width={14} height={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-sm font-medium text-foreground">
                      <span className="truncate">{cv.versionName}</span>
                      {cv.isPrimary && <StarIcon />}
                    </p>
                    <p className={cn("text-xs", s.tone)}>{s.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <div className="rounded-card border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-5">
        <h2 className="text-sm font-semibold text-[#0F766E]">Quick tips</h2>
        <ul className="mt-2 space-y-1.5 text-sm text-[#115E59]">
          <li>Use a text PDF or DOCX, not a photo of your CV</li>
          <li>Add start and end dates for every job</li>
          <li>Keep your skills in one clear section</li>
        </ul>
      </div>

      {showProblems && (
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-foreground">Common problems</h2>
          <ul className="mt-2 space-y-1">
            {PROBLEMS.map((p) => {
              const Icon = p.icon;
              const active = !!activeError && p.codes.includes(activeError);
              return (
                <li
                  key={p.title}
                  className={cn("flex gap-3 rounded-lg px-2 py-2", active ? "bg-error/10" : "")}
                  aria-current={active || undefined}
                >
                  <Icon
                    width={15}
                    height={15}
                    className={cn("mt-0.5 shrink-0", active ? "text-error-text" : "text-secondary-foreground")}
                  />
                  <div>
                    <p className={cn("text-sm font-medium", active ? "text-error-text" : "text-foreground")}>{p.title}</p>
                    <p className="text-xs text-secondary-foreground">{p.fix}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </aside>
  );
}