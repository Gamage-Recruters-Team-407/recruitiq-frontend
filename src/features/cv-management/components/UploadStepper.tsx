import { cn } from "@/utils/cn";
import type { CvParsingStatus } from "../types/cv";
import type { UploadPhase } from "../hooks/useCvUpload";
import { CheckIcon, SparkIcon, XIcon } from "./CvIcons";

type State = "todo" | "active" | "done" | "failed";

function getStates(phase: UploadPhase, status: CvParsingStatus | null): State[] {
  const saved = phase === "processing" || phase === "done";
  const upload: State = saved ? "done" : phase === "error" ? "failed" : "active";

  let ai: State = "todo";
  let review: State = "todo";
  let verified: State = "todo";
  if (status === "QUEUED" || status === "PROCESSING") ai = "active";
  if (status === "FAILED") ai = "failed";
  if (status === "PENDING_REVIEW" || status === "PARTIAL") {
    ai = "done";
    review = "active";
  }
  if (status === "VERIFIED") {
    ai = review = verified = "done";
  }
  return [upload, ai, review, verified];
}

const LABELS = ["Upload", "AI reading", "You review", "Verified"];

export function UploadStepper({ phase, status }: { phase: UploadPhase; status: CvParsingStatus | null }) {
  const states = getStates(phase, status);

  return (
    <ol className="flex items-start rounded-card border border-border bg-surface px-4 py-4 shadow-card sm:px-8" aria-label="Upload progress">
      {LABELS.map((label, i) => {
        const s = states[i];
        const isAi = i === 1;
        return (
          <li key={label} className="flex flex-1 items-start last:flex-none">
            <div className="flex w-20 flex-col items-center gap-2 text-center sm:w-24">
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full text-sm font-semibold motion-safe:transition-colors",
                  s === "done" && "bg-primary text-inverse",
                  s === "active" && (isAi ? "bg-[#8B5CF6] text-white ring-4 ring-[#8B5CF6]/15" : "bg-primary text-inverse ring-4 ring-primary/15"),
                  s === "failed" && "bg-error text-inverse",
                  s === "todo" && "border-2 border-border text-secondary-foreground",
                )}
              >
                {s === "done" ? (
                  <CheckIcon width={16} height={16} />
                ) : s === "failed" ? (
                  <XIcon width={16} height={16} />
                ) : isAi && s === "active" ? (
                  <SparkIcon width={16} height={16} />
                ) : (
                  i + 1
                )}
              </span>
              <span
                className={cn(
                  "text-xs font-medium sm:text-sm",
                  s === "todo" ? "text-secondary-foreground" : s === "failed" ? "text-error-text" : isAi && s === "active" ? "text-[#7C3AED]" : "text-foreground",
                )}
                aria-current={s === "active" ? "step" : undefined}
              >
                {label}
              </span>
            </div>
            {i < LABELS.length - 1 && (
              <span
                aria-hidden
                className={cn("mt-[18px] h-0.5 flex-1 rounded-full", states[i] === "done" ? "bg-primary" : "bg-border")}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}