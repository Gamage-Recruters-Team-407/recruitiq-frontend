import { Button } from "@/components/ui";
import { cn } from "@/utils/cn";
import { AlertIcon, ArrowRightIcon, CheckIcon, XIcon } from "./CvIcons";
import styles from "./CvUpload.module.css";

const RESULT: Record<"PENDING_REVIEW" | "PARTIAL" | "VERIFIED" | "FAILED", { tone: "success" | "warning" | "error"; title: string; text: string }> = {
  PENDING_REVIEW: { tone: "success", title: "Your CV is ready to review", text: "AI finished reading it. Check what it found before it's saved." },
  PARTIAL: { tone: "warning", title: "Almost there — a few parts need your check", text: "AI wasn't sure about some sections. They're highlighted for you." },
  VERIFIED: { tone: "success", title: "Your CV is verified", text: "Your profile is ready for job matching." },
  FAILED: { tone: "error", title: "AI couldn't read this CV", text: "Try a clearer file, or fill in your profile by hand." },
};

const TONE = {
  success: "bg-success/10 text-success-text",
  warning: "bg-warning/15 text-warning-text",
  error: "bg-error/10 text-error-text",
};

interface UploadResultCardProps {
  status: keyof typeof RESULT;
  fileName: string;
  onReview?: () => void;
  onMyCvs: () => void;
  onAnother: () => void;
}

export function UploadResultCard({ status, fileName, onReview, onMyCvs, onAnother }: UploadResultCardProps) {
  const r = RESULT[status];
  const Icon = r.tone === "success" ? CheckIcon : r.tone === "warning" ? AlertIcon : XIcon;
  const canReview = status === "PENDING_REVIEW" || status === "PARTIAL";

  return (
    <div className="px-2 py-4 text-center" role="status">
      <span className={cn("mx-auto flex size-16 items-center justify-center rounded-full", TONE[r.tone], styles.pop)}>
        <Icon width={30} height={30} />
      </span>
      <h3 className="mt-4 text-xl font-bold text-foreground">{r.title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-secondary-foreground">{r.text}</p>
      <p className="mx-auto mt-3 inline-flex max-w-full rounded-full bg-surface-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
        <span className="truncate">{fileName}</span>
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button variant="ghost" onClick={onAnother}>Upload another</Button>
        <Button variant="outline" onClick={onMyCvs}>Go to My CVs</Button>
        {canReview && onReview && (
          <Button rightIcon={<ArrowRightIcon />} onClick={onReview}>
            Review AI results
          </Button>
        )}
      </div>
    </div>
  );
}