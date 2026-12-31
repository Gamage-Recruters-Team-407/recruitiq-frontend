"use client";

import { AlertIcon, CheckIcon, LoaderIcon } from "../CvIcons";

interface ReviewActionBarProps {
  issueCount: number;
  dirty: boolean;
  verified: boolean;
  draftSavedAt: string | null;
  saving: "draft" | "verify" | null;
  error: string;
  onFirstIssue: () => void;
  onSaveDraft: () => void;
  onVerify: () => void;
}

export function ReviewActionBar({ issueCount, dirty, verified, draftSavedAt, saving, error, onFirstIssue, onSaveDraft, onVerify }: ReviewActionBarProps) {
  const savedText = draftSavedAt
    ? `Draft saved ${new Date(draftSavedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`
    : "Not saved yet";

  return (
    <div className="sticky bottom-4 z-30 mt-2 rounded-card bg-[#101D36] px-5 py-4 shadow-lg">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1" aria-live="polite">
          {issueCount > 0 ? (
            <button type="button" onClick={onFirstIssue} className="rq-focus inline-flex items-center gap-2 text-sm font-semibold text-[#FCD34D] hover:underline">
              <AlertIcon width={16} height={16} />
              {issueCount} {issueCount === 1 ? "thing needs" : "things need"} your check · show me
            </button>
          ) : (
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#5EEAD4]">
              <CheckIcon width={16} height={16} />
              {verified && !dirty ? "Verified. Change anything and confirm again to update it." : "Everything is checked. You can verify now."}
            </p>
          )}
          <p className="mt-0.5 text-xs text-slate-400">{dirty ? "You have unsaved changes" : savedText}</p>
          {error && (
            <p role="alert" className="mt-1 text-xs font-semibold text-[#FCA5A5]">
              {error}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onSaveDraft}
          disabled={!!saving || !dirty}
          className="rq-focus inline-flex min-h-control-md items-center gap-2 rounded-md border border-slate-500 px-4 text-sm font-semibold text-white enabled:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving === "draft" && <LoaderIcon width={16} height={16} className="motion-safe:animate-spin" />}
          Save draft
        </button>
        <button
          type="button"
          onClick={onVerify}
          disabled={!!saving}
          className="rq-focus inline-flex min-h-control-md items-center gap-2 rounded-md bg-[#14B8A6] px-4 text-sm font-semibold text-white enabled:hover:bg-[#0D9488] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving === "verify" ? <LoaderIcon width={16} height={16} className="motion-safe:animate-spin" /> : <CheckIcon width={16} height={16} />}
          Confirm and verify
        </button>
      </div>
    </div>
  );
}