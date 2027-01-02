// Pieces of the CV version history page (SRS FR-CND-006).
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import type { CvDocument } from "../../types/cv";
import type { CvHistory, CvHistoryEvent, CvSnapshotSummary } from "../../types/cvHistory";
import { AlertIcon, ArrowRightIcon, BriefcaseIcon, CheckIcon, EyeIcon, LoaderIcon, LockIcon, PencilIcon, SparkIcon, StarIcon, UploadIcon, XIcon } from "../CvIcons";
import { FileTile, StatusChip, formatDate, formatDateTime, formatSize } from "../list/CvListKit";
import s from "../list/MyCvs.module.css";

export function HistoryHero({ history }: { history: CvHistory | null }) {
  const count = history?.snapshots.length ?? 0;
  return (
    <header className="flex flex-wrap items-center justify-between gap-6 rounded-card bg-[#101D36] px-6 py-6 sm:px-8">
      <div className="min-w-0">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
          <Link href="/candidate/dashboard" className="hover:text-white">
            Candidate portal
          </Link>
          <span className="mx-1.5">/</span>
          <Link href="/candidate/cv-management" className="hover:text-white">
            My CVs
          </Link>
          <span className="mx-1.5">/</span>
          <span aria-current="page" className="text-slate-300">
            Version history
          </span>
        </nav>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/20 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
          <LockIcon width={13} height={13} /> Applications keep their own copy
        </span>
        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Version history</h1>
        <p className="mt-1 truncate text-sm text-slate-300">
          {history ? `${history.cv.versionName} · ${history.cv.originalFileName}` : "Loading…"}
        </p>
      </div>

      {history && (
        <div className="flex items-center gap-4">
          <div className="flex size-16 flex-col items-center justify-center rounded-full border-[6px] border-[#8B5CF6]/40 text-white">
            <span className="text-lg font-bold leading-none">{count}</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/20 px-3 py-1 text-xs font-semibold text-[#C4B5FD]">
              <LockIcon width={12} height={12} /> {count === 1 ? "1 locked copy" : `${count} locked copies`}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">
              <BriefcaseIcon width={12} height={12} /> {count ? `Sent with ${count} application${count === 1 ? "" : "s"}` : "Not sent yet"}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}

/** Chips to jump between the candidate's CV versions. */
export function VersionSwitcher({ versions, currentId, onSelect }: { versions: CvDocument[]; currentId: string; onSelect: (id: string) => void }) {
  if (versions.length < 2) return null;
  return (
    <nav aria-label="Choose a CV version" className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-secondary-foreground">Version</span>
      {versions.map((v) => {
        const on = v.id === currentId;
        return (
          <button
            key={v.id}
            type="button"
            onClick={() => onSelect(v.id)}
            aria-current={on || undefined}
            className={cn(
              "rq-focus inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium",
              on ? "border-primary bg-primary text-inverse" : "border-border bg-surface text-foreground hover:border-primary/40",
              v.status === "ARCHIVED" && !on && "text-secondary-foreground",
            )}
          >
            {v.versionName}
            {v.status === "ARCHIVED" && <span className={cn("text-xs", on ? "text-inverse/80" : "text-secondary-foreground")}>· archived</span>}
          </button>
        );
      })}
    </nav>
  );
}

const EVENT: Record<CvHistoryEvent["type"], { icon: ReactNode; tone: string }> = {
  UPLOADED: { icon: <UploadIcon width={14} height={14} />, tone: "bg-primary/10 text-primary" },
  PARSED: { icon: <SparkIcon width={14} height={14} />, tone: "bg-[#8B5CF6]/10 text-[#7C3AED]" },
  PARSE_FAILED: { icon: <XIcon width={14} height={14} />, tone: "bg-error/10 text-error-text" },
  DRAFT_SAVED: { icon: <PencilIcon width={14} height={14} />, tone: "bg-surface-secondary text-secondary-foreground" },
  VERIFIED: { icon: <CheckIcon width={14} height={14} />, tone: "bg-[#14B8A6]/15 text-[#0F766E]" },
  APPLIED: { icon: <LockIcon width={14} height={14} />, tone: "bg-[#8B5CF6]/15 text-[#7C3AED]" },
};

function eventText(e: CvHistoryEvent): { title: string; detail?: string } {
  switch (e.type) {
    case "UPLOADED":
      return { title: "You uploaded this CV" };
    case "PARSED":
      return { title: "AI read your CV", detail: e.confidence != null ? `Confidence ${Math.round(e.confidence * 100)}%` : undefined };
    case "PARSE_FAILED":
      return { title: "AI couldn't read this CV", detail: "You can fill in the details by hand" };
    case "DRAFT_SAVED":
      return { title: "You saved changes as a draft" };
    case "VERIFIED":
      return { title: "You verified the details" };
    case "APPLIED":
      return {
        title: e.companyName ? `Sent to ${e.companyName}` : "Sent with an application",
        detail: [e.jobTitle, "locked copy made"].filter(Boolean).join(" · "),
      };
  }
}

export function HistoryTimeline({ events }: { events: CvHistoryEvent[] }) {
  return (
    <section aria-labelledby="timeline-title" className="flex-1 rounded-card border border-border bg-surface p-5 shadow-card">
      <h2 id="timeline-title" className="text-base font-semibold text-foreground">
        What happened to this CV
      </h2>
      <p className="text-xs text-secondary-foreground">Newest first</p>
      <ol className="mt-4">
        {events.map((e, i) => {
          const t = eventText(e);
          const last = i === events.length - 1;
          return (
            <li key={`${e.type}-${e.at}`} className={cn(s.enter, "relative flex gap-3 pb-5 last:pb-0")} style={{ animationDelay: `${i * 50}ms` }}>
              {!last && <span className="absolute left-[15px] top-8 bottom-0 w-px bg-border" aria-hidden />}
              <span className={cn("relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full", EVENT[e.type].tone)}>{EVENT[e.type].icon}</span>
              <div className="min-w-0 pt-1">
                <p className="text-sm font-semibold text-foreground">{t.title}</p>
                {t.detail && <p className="text-xs text-secondary-foreground">{t.detail}</p>}
                <p className="mt-0.5 text-xs text-secondary-foreground">{formatDateTime(e.at)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function SnapshotCard({ snap, index, onView }: { snap: CvSnapshotSummary; index: number; onView: (id: string) => void }) {
  const app = snap.application;
  return (
    <li className={cn(s.enter, "rounded-card border border-border bg-surface p-4 shadow-card")} style={{ animationDelay: `${index * 60}ms` }}>
      <div className="flex gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#7C3AED]">
          <BriefcaseIcon width={18} height={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">{app?.jobTitle ?? (snap.source === "BULK_INGESTION" ? "Added by a recruiter" : "Job application")}</p>
              <p className="truncate text-sm text-secondary-foreground">{app?.companyName ?? "Company details not available"}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#8B5CF6]/10 px-2.5 py-0.5 text-xs font-semibold text-[#7C3AED]">
              <LockIcon width={11} height={11} /> Locked copy
            </span>
          </div>
          <p className="mt-1 text-xs text-secondary-foreground">
            Applied {formatDateTime(snap.createdAt)}
            {app?.reference && <> · {app.reference}</>}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-surface-secondary/60 p-3">
        <FileTile type={snap.fileType} />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-secondary-foreground">What the employer sees</p>
          <p className="truncate text-sm font-medium text-foreground">
            {snap.versionName} · {snap.originalFileName}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
            <span className="rounded-full bg-surface px-2 py-0.5 text-secondary-foreground">{snap.skillCount} skills</span>
            <span className="rounded-full bg-surface px-2 py-0.5 text-secondary-foreground">
              {snap.experienceCount} job{snap.experienceCount === 1 ? "" : "s"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#14B8A6]/15 px-2 py-0.5 font-medium text-[#0F766E]">
              <CheckIcon width={11} height={11} /> Verified {formatDate(snap.verifiedAt)}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onView(snap.id)}
          className="rq-focus inline-flex min-h-control-md shrink-0 items-center gap-1.5 self-center rounded-md border border-muted bg-surface px-3.5 text-sm font-semibold text-foreground hover:border-[#8B5CF6]/40 hover:text-[#7C3AED]"
        >
          <EyeIcon width={15} height={15} /> View locked copy
        </button>
      </div>
    </li>
  );
}

export function ChangedNotice() {
  return (
    <div className="flex gap-2.5 rounded-card border border-warning/30 bg-warning/10 p-4 text-sm text-foreground">
      <AlertIcon width={16} height={16} className="mt-0.5 shrink-0 text-warning-text" />
      <p>
        <span className="font-semibold">You changed this CV after your last application.</span> Employers still see the copy you sent. Your changes are used
        for new applications.
      </p>
    </div>
  );
}

function Fact({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "good" | "warn" | "blue" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        tone === "good" && "bg-[#14B8A6]/15 text-[#0F766E]",
        tone === "warn" && "bg-warning/15 text-warning-text",
        tone === "blue" && "bg-primary/10 text-primary",
        tone === "plain" && "bg-surface-secondary text-secondary-foreground",
      )}
    >
      {children}
    </span>
  );
}

export function CurrentVersionCard({ cv, verifiedAt }: { cv: CvDocument; verifiedAt: string | null }) {
  const verified = cv.parsingStatus === "VERIFIED";
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-card">
      <div className="flex items-center gap-3">
        <FileTile type={cv.fileType} dim={cv.status === "ARCHIVED"} />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-secondary-foreground">Current version</p>
          <p className="truncate font-semibold text-foreground">{cv.versionName}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <StatusChip status={cv.parsingStatus} short />
            {cv.status === "ARCHIVED" && <span className="rounded-full bg-surface-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">Archived</span>}
          </div>
        </div>
        <Link
          href={`/candidate/cv-management?id=${cv.id}`}
          className="rq-focus inline-flex min-h-control-md shrink-0 items-center rounded-md border border-muted px-3.5 text-sm font-semibold text-foreground hover:bg-surface-secondary"
        >
          Open in My CVs
        </Link>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border pt-3">
        <Fact>
          {cv.fileType} · {formatSize(cv.fileSize)}
        </Fact>
        <Fact>
          <UploadIcon width={11} height={11} /> Uploaded {formatDate(cv.createdAt)}
        </Fact>
        {verified && verifiedAt ? (
          <Fact tone="good">
            <CheckIcon width={11} height={11} /> Verified {formatDate(verifiedAt)}
          </Fact>
        ) : (
          <Fact tone="warn">
            <AlertIcon width={11} height={11} /> Not verified yet
          </Fact>
        )}
        {cv.confidence != null && (
          <Fact>
            <SparkIcon width={11} height={11} /> AI confidence {Math.round(cv.confidence * 100)}%
          </Fact>
        )}
        {cv.isPrimary && (
          <Fact tone="blue">
            <StarIcon width={11} height={11} /> Primary CV
          </Fact>
        )}
      </div>
    </div>
  );
}

type StepState = "done" | "now" | "later";

function Step({ n, state, title, children }: { n: number; state: StepState; title: string; children?: ReactNode }) {
  return (
    <li className="relative flex flex-1 gap-3 sm:flex-col sm:items-center sm:text-center">
      <span
        className={cn(
          "relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
          state === "done" && "border-[#14B8A6] bg-[#14B8A6] text-white",
          state === "now" && "border-primary bg-primary/10 text-primary",
          state === "later" && "border-border bg-surface text-secondary-foreground",
        )}
      >
        {state === "done" ? <CheckIcon width={16} height={16} /> : n === 3 ? <LockIcon width={15} height={15} /> : n}
      </span>
      <div className="min-w-0 pb-1 sm:px-2">
        <p className={cn("text-sm font-semibold", state === "later" ? "text-secondary-foreground" : "text-foreground")}>{title}</p>
        {children && <div className="mt-1 text-xs text-secondary-foreground">{children}</div>}
      </div>
    </li>
  );
}

/** Shown when this version hasn't been sent with any application yet. */
export function NoCopiesGuide({ cv }: { cv: CvDocument }) {
  const archived = cv.status === "ARCHIVED";
  const reading = cv.parsingStatus === "QUEUED" || cv.parsingStatus === "PROCESSING";
  const verified = cv.parsingStatus === "VERIFIED";
  const reviewHref = `/candidate/cv-management/verification?id=${cv.id}`;

  return (
    <div className="flex flex-1 flex-col justify-center rounded-card border border-border bg-surface p-6 shadow-card">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#8B5CF6]/10 text-[#7C3AED]">
          <LockIcon width={18} height={18} />
        </span>
        <div>
          <p className="font-semibold text-foreground">Not sent with any applications yet</p>
          <p className="text-sm text-secondary-foreground">
            {archived ? "Archived versions can't be used to apply." : "Here's how a locked copy gets saved."}
          </p>
        </div>
      </div>

      <ol className="relative mt-6 flex flex-col gap-4 sm:flex-row sm:gap-0">
        <span className="absolute left-[17px] top-9 bottom-9 w-0.5 bg-border sm:left-[16.6%] sm:right-[16.6%] sm:top-[17px] sm:bottom-auto sm:h-0.5 sm:w-auto" aria-hidden />
        <Step n={1} state={verified ? "done" : "now"} title="Verify your details">
          {verified ? "Done. Employers get details you've checked." : reading ? (
            <span className="inline-flex items-center gap-1">
              <LoaderIcon width={11} height={11} className="motion-safe:animate-spin" /> AI is still reading this CV
            </span>
          ) : (
            "Check what AI found and confirm it."
          )}
        </Step>
        <Step n={2} state={verified && !archived ? "now" : "later"} title="Apply with this CV">
          Pick this version on a job&apos;s application form.
        </Step>
        <Step n={3} state="later" title="A locked copy appears here">
          Exactly as you sent it. It never changes.
        </Step>
      </ol>

      {archived ? (
        <Link
          href={`/candidate/cv-management?id=${cv.id}`}
          className="rq-focus mx-auto mt-6 inline-flex min-h-control-md items-center gap-2 rounded-md border border-muted px-4 text-sm font-semibold text-foreground hover:bg-surface-secondary"
        >
          Restore it in My CVs <ArrowRightIcon width={15} height={15} />
        </Link>
      ) : !verified && !reading ? (
        <Link
          href={reviewHref}
          className="rq-focus mx-auto mt-6 inline-flex min-h-control-md items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-inverse hover:bg-primary-hover"
        >
          <SparkIcon width={15} height={15} /> Review and verify
        </Link>
      ) : null}
    </div>
  );
}