import Link from "next/link";
import { cn } from "@/utils/cn";
import type { CvReview } from "../../types/cvReview";
import { AlertIcon, CheckIcon, SparkIcon } from "../CvIcons";

function ConfidenceRing({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-16 shrink-0" role="img" aria-label={`AI confidence ${pct}%`}>
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="6" />
        <circle cx="32" cy="32" r={r} fill="none" stroke="#14B8A6" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(c * pct) / 100} ${c}`} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">{pct}%</span>
    </div>
  );
}

const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : null;

export function ReviewHero({ review, fieldCount, issueCount }: { review: CvReview; fieldCount: number; issueCount: number }) {
  const { cv } = review;
  return (
    <header className="flex flex-wrap items-center justify-between gap-6 rounded-card bg-[#101D36] px-6 py-6 sm:px-8">
      <div className="min-w-0">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
          <Link href="/candidate/dashboard" className="hover:text-white">Candidate portal</Link>
          <span className="mx-1.5">/</span>
          <Link href="/candidate/cv-management" className="hover:text-white">CV management</Link>
          <span className="mx-1.5">/</span>
          <span aria-current="page" className="text-slate-300">Review</span>
        </nav>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/20 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
          <SparkIcon width={13} height={13} /> AI-extracted · you have the final say
        </span>
        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Check what AI found</h1>
        <p className="mt-1 truncate text-sm text-slate-300">
          {cv.versionName} · {cv.originalFileName}
        </p>
        <p className="mt-2 text-xs text-slate-400">
          {review.extractedAt && <>AI read it on {fmt(review.extractedAt)}</>}
          {review.verifiedAt && <> · Verified on {fmt(review.verifiedAt)}</>}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {review.aggregateConfidence !== null && (
          <div className="flex items-center gap-3">
            <ConfidenceRing value={review.aggregateConfidence} />
            <p className="text-xs leading-tight text-slate-300">
              AI
              <br />
              confidence
            </p>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8A6]/20 px-3 py-1 text-xs font-semibold text-[#5EEAD4]">
            <CheckIcon width={12} height={12} /> {fieldCount} details found
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
              issueCount ? "bg-[#F59E0B]/20 text-[#FCD34D]" : "bg-[#14B8A6]/20 text-[#5EEAD4]",
            )}
          >
            {issueCount ? <AlertIcon width={12} height={12} /> : <CheckIcon width={12} height={12} />}
            {issueCount ? `${issueCount} need your check` : "All checked"}
          </span>
        </div>
      </div>
    </header>
  );
}