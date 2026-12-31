import Link from "next/link";
import { cn } from "@/utils/cn";
import { FileIcon, SparkIcon } from "./CvIcons";
import styles from "./CvUpload.module.css";

function ScanIllustration() {
  return (
    <div className="relative mx-auto h-44 w-full max-w-[260px]" aria-hidden>
      {/* the CV page being scanned */}
      <div className="absolute left-1/2 top-1 h-40 w-32 -translate-x-1/2 overflow-hidden rounded-xl bg-white px-3 py-3.5">
        <div className="size-9 rounded-full bg-slate-200" />
        <div className="mt-2.5 h-1.5 w-3/4 rounded bg-slate-300" />
        <div className="mt-3 h-1 w-11/12 rounded bg-slate-200" />
        <div className="mt-1.5 h-1 w-4/5 rounded bg-slate-200" />
        <div className="mt-1.5 h-1 w-5/6 rounded bg-slate-200" />
        <div className="mt-3 h-1 w-3/5 rounded bg-slate-200" />
        <div className="mt-1.5 h-1 w-3/4 rounded bg-slate-200" />
        <div className="mt-1.5 h-1 w-2/3 rounded bg-slate-200" />
        <div className={styles.scanline} />
      </div>
      {/* what AI pulls out */}
      <span className={cn("absolute left-0 top-5 rounded-full bg-[#14B8A6] px-3 py-1 text-xs font-semibold text-white", styles.float)}>
        Roles
      </span>
      <span className={cn("absolute right-0 top-16 rounded-full bg-[#8B5CF6] px-3 py-1 text-xs font-semibold text-white", styles.floatLate)}>
        Skills
      </span>
      <span className={cn("absolute bottom-4 left-2 rounded-full bg-[#2563EB] px-3 py-1 text-xs font-semibold text-white", styles.float)}>
        Education
      </span>
    </div>
  );
}

export function CvHero({ versions }: { versions: { used: number; limit: number } | null }) {
  const full = !!versions && versions.used >= versions.limit;

  return (
    <header className="grid items-center gap-6 overflow-hidden rounded-card bg-[#101D36] px-6 py-7 sm:px-9 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div>
        <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
          <Link href="/candidate/dashboard" className="hover:text-white">Candidate portal</Link>
          <span className="mx-1.5">/</span>
          <Link href="/candidate/cv-management" className="hover:text-white">CV management</Link>
          <span className="mx-1.5">/</span>
          <span aria-current="page" className="text-slate-300">Upload</span>
        </nav>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/20 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
          <SparkIcon width={13} height={13} /> AI-powered
        </span>
        <h1 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">
          Turn your CV into a <span className="text-[#5EEAD4]">smart profile</span>
        </h1>
        <p className="mt-2 max-w-lg text-sm text-slate-300">
          Upload once. AI pulls out your roles, education and skills, you check them, and you&apos;re ready for job matching.
        </p>

        {versions && (
          <div className="mt-5 flex items-center gap-2" aria-label={`${versions.used} of ${versions.limit} CV versions used`}>
            <span className="text-xs text-slate-400">Your versions</span>
            <span className="flex gap-0.5" aria-hidden>
              {Array.from({ length: versions.limit }).map((_, i) => (
                <FileIcon
                  key={i}
                  width={20}
                  height={20}
                  className={i < versions.used ? (full ? "text-[#F59E0B]" : "text-[#5EEAD4]") : "text-slate-600"}
                />
              ))}
            </span>
            <span className="text-sm font-semibold text-white">
              {versions.used} / {versions.limit}
            </span>
          </div>
        )}
      </div>

      <div className="hidden md:block">
        <ScanIllustration />
      </div>
    </header>
  );
}