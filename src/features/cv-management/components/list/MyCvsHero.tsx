import Link from "next/link";
import { cn } from "@/utils/cn";
import type { CvDocument } from "../../types/cv";
import { AlertIcon, CheckIcon, SparkIcon, UploadIcon } from "../CvIcons";

interface MyCvsHeroProps {
  items: CvDocument[] | null;
  limit: number;
  onUpload: () => void;
}

function CapacityRing({ used, limit }: { used: number; limit: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, used / limit);
  const full = used >= limit;
  return (
    <div className="relative size-16 shrink-0" role="img" aria-label={`${used} of ${limit} CV versions used`}>
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={full ? "#F59E0B" : "#14B8A6"}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
        {used}/{limit}
      </span>
    </div>
  );
}

export function MyCvsHero({ items, limit, onUpload }: MyCvsHeroProps) {
  const used = items?.length ?? 0;
  const verified = items?.filter((c) => c.parsingStatus === "VERIFIED").length ?? 0;
  const toCheck = items?.filter((c) => ["PENDING_REVIEW", "PARTIAL", "FAILED"].includes(c.parsingStatus)).length ?? 0;
  const full = used >= limit;

  return (
    <header className="flex flex-wrap items-center justify-between gap-6 rounded-card bg-[#101D36] px-6 py-6 sm:px-8">
      <div className="min-w-0">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
          <Link href="/candidate/dashboard" className="hover:text-white">
            Candidate portal
          </Link>
          <span className="mx-1.5">/</span>
          <span aria-current="page" className="text-slate-300">
            My CVs
          </span>
        </nav>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/20 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
          <SparkIcon width={13} height={13} /> Your CV library
        </span>
        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">My CVs</h1>
        <p className="mt-1 text-sm text-slate-300">Keep up to {limit} versions tailored for different roles. Choose which one to attach when you apply.</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {items && (
          <>
            <div className="flex items-center gap-3">
              <CapacityRing used={used} limit={limit} />
              <p className="text-xs leading-tight text-slate-300">
                {full ? "Limit" : "Versions"}
                <br />
                {full ? "reached" : "used"}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8A6]/20 px-3 py-1 text-xs font-semibold text-[#5EEAD4]">
                <CheckIcon width={12} height={12} /> {verified} verified
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                  toCheck ? "bg-[#F59E0B]/20 text-[#FCD34D]" : "bg-[#14B8A6]/20 text-[#5EEAD4]",
                )}
              >
                {toCheck ? <AlertIcon width={12} height={12} /> : <CheckIcon width={12} height={12} />}
                {toCheck ? `${toCheck} need your check` : "All checked"}
              </span>
            </div>
          </>
        )}
        <button
          type="button"
          onClick={onUpload}
          title={full ? `You already have ${limit} active CVs. Archive or delete one first.` : undefined}
          className="rq-focus inline-flex min-h-control-md items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
        >
          <UploadIcon width={16} height={16} /> Upload new version
        </button>
      </div>
    </header>
  );
}