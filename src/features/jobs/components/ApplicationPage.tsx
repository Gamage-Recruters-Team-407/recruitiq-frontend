"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, CalendarDays, Check, Copy, FileText, Info, Paperclip, X } from "lucide-react";
import { Skeleton } from "@/components/ui";
import { useApplications } from "../hooks/useApplications";
import { cvs, eligible, type Receipt } from "../services/application";
import { getPublishedJobById } from "../services/mockJobs";
import type { Job } from "../types/job";
import { localDay } from "../utils/savedJobs";
import { ApplicationWizard } from "./ApplicationWizard";
import motion from "./jobMotion.module.css";
import styles from "./application.module.css";

const browse = <Link className="rq-focus inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-5 font-semibold hover:bg-surface-secondary" href="/jobs">Browse more jobs</Link>;

const companyColors: Record<string, string> = {
  LL: "bg-primary text-inverse",
  TS: "bg-accent text-navy",
  KS: "bg-ai-text text-inverse",
  PR: "bg-teal-hover text-inverse",
};

function Confirmation({ receipt, job, fallbackTitle, existing }: {
  receipt: Receipt;
  job?: Job | null;
  fallbackTitle: string;
  existing: boolean;
}) {
  const cv = cvs.find(item => item.id === receipt.cvId);
  const date = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo",
  }).format(new Date(receipt.submittedAt));
  const [copyNotice, setCopyNotice] = useState<"copied" | "failed" | null>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  const initials = job?.companyInitials;

  async function copyReference() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(receipt.reference);
      setCopyNotice("copied");
    } catch {
      setCopyNotice("failed");
    }
  }

  return (
    <section className={`mx-auto w-full max-w-[640px] rounded-2xl border border-border bg-surface p-3 shadow-md sm:p-4 ${motion.enter}`}>
      <div className="flex flex-col items-center gap-2.5 rounded-xl bg-accent/10 px-3 py-3.5 text-center sm:flex-row sm:gap-4 sm:px-4 sm:text-left">
        <div className={`relative grid size-16 shrink-0 place-items-center rounded-full bg-accent/10 ${styles.successBadge}`}>
          <span aria-hidden className={`pointer-events-none absolute inset-1 rounded-full border border-accent/50 ${styles.successRipple}`} />
          <div className="relative grid size-12 place-items-center rounded-full bg-accent/20">
            <div className={`grid size-10 place-items-center rounded-full bg-teal-hover text-inverse shadow-sm ${styles.successIcon}`}>
              <Check aria-hidden size={23} strokeWidth={3} className={styles.check} />
            </div>
          </div>
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-snug tracking-tight text-navy sm:text-2xl">
            {existing ? "You already applied in this demo" : "Demo application submitted"}
          </h1>
          <p className="mt-1 text-sm leading-snug text-secondary-foreground">
            {existing ? "Your existing demo application receipt is shown below." : "Your demo application has been saved successfully."}
          </p>
        </div>
      </div>

      <div className={`mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5 ${styles.receiptReveal} ${styles.revealFirst}`}>
        <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold ${companyColors[initials ?? ""] ?? "bg-navy text-inverse"}`}>
          {initials || <FileText size={21} />}
        </span>
        <div className="min-w-0 flex-1 wrap-anywhere">
          <p className="text-base font-bold leading-snug text-navy">{job?.title ?? fallbackTitle}</p>
          {job && <p className="mt-1 text-xs text-secondary-foreground sm:text-sm">{job.company}</p>}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-info/10 px-3 py-1.5 text-xs font-semibold text-info-text">
          <span aria-hidden className="size-1.5 rounded-full bg-primary" />{receipt.status}
        </span>
      </div>

      <div className={`mt-3 ${styles.receiptReveal} ${styles.revealSecond}`}>
        <h2 className="mb-2 text-sm font-bold text-navy">Application receipt</h2>
        <dl className="divide-y divide-border rounded-xl border border-border px-3 sm:px-4">
          <div className="grid min-w-0 gap-1.5 py-2 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:items-center">
            <dt className="flex items-center gap-2 text-secondary-foreground">
              <FileText aria-hidden size={17} className="shrink-0" />Application reference
            </dt>
            <dd className="flex min-w-0 items-center gap-2">
              <span className="min-w-0 flex-1 select-all break-all font-mono text-xs font-semibold leading-relaxed text-navy sm:text-[13px]">{receipt.reference}</span>
              <button ref={copyButton} type="button" aria-label="Copy application reference" title="Copy application reference"
                onClick={copyReference}
                className="rq-focus grid size-11 shrink-0 place-items-center rounded-lg border border-border bg-surface text-primary hover:bg-primary/5 motion-safe:transition-colors motion-safe:active:scale-95">
                {copyNotice === "copied" ? <Check aria-hidden size={17} className="text-teal-hover" /> : <Copy aria-hidden size={17} />}
              </button>
            </dd>
          </div>
          <div className="grid min-w-0 gap-1.5 py-2 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:items-center">
            <dt className="flex items-center gap-2 text-secondary-foreground">
              <CalendarDays aria-hidden size={17} className="shrink-0" />Submitted (Sri Lanka)
            </dt>
            <dd className="min-w-0 font-semibold text-navy wrap-anywhere">
              <time dateTime={receipt.submittedAt}>{date}</time>
            </dd>
          </div>
          <div className="grid min-w-0 gap-1.5 py-2 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:items-center">
            <dt className="flex items-center gap-2 text-secondary-foreground">
              <Paperclip aria-hidden size={17} className="shrink-0" />Selected CV
            </dt>
            <dd className="min-w-0 font-semibold text-navy wrap-anywhere">
              {cv ? `${cv.name} · v${cv.version}` : "CV version unavailable"}
            </dd>
          </div>
        </dl>
      </div>

      <div className={`mt-3 ${styles.receiptReveal} ${styles.revealThird}`}>
        <p className="flex items-start gap-2.5 rounded-xl bg-ai/10 px-3 py-2.5 text-left text-[13px] leading-snug text-navy">
          <Info aria-hidden size={18} className="mt-0.5 shrink-0 text-ai-text" />
          <span><strong>Demo receipt only.</strong> Nothing was sent to the employer. Tracking shows your demo application receipt. Live status updates are not connected yet.</span>
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link className="rq-focus inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 font-semibold text-inverse hover:bg-primary-hover motion-safe:transition motion-safe:active:scale-95"
            href={`/candidate/applications/${encodeURIComponent(receipt.reference)}`}>
            Track this application <ArrowRight aria-hidden size={16} />
          </Link>
          {browse}
        </div>
      </div>

      <p role="status" aria-atomic="true" className="sr-only">
        {copyNotice === "copied" ? "Application reference copied." : copyNotice === "failed" ? "Could not copy. Select and copy the reference manually." : ""}
      </p>
      {copyNotice && typeof document !== "undefined" && createPortal(
        <div className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 overflow-hidden rounded-xl border border-l-4 bg-surface shadow-xl sm:left-auto sm:right-6 sm:bottom-6 sm:w-[370px] ${copyNotice === "copied" ? "border-accent/40 border-l-teal-hover" : "border-primary/20 border-l-primary"} ${motion.enter}`}>
          <div className={`flex items-start gap-3 p-3.5 ${copyNotice === "copied" ? "bg-accent/5" : "bg-primary/5"}`}>
            <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-lg ${copyNotice === "copied" ? "bg-accent/20 text-teal-hover" : "bg-primary/10 text-primary"}`}>
              {copyNotice === "copied" ? <Check size={19} /> : <Info size={19} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-navy">{copyNotice === "copied" ? "Reference copied" : "Unable to copy reference"}</p>
              <p className="mt-1 text-xs leading-relaxed text-secondary-foreground">
                {copyNotice === "copied" ? "Application reference copied to your clipboard." : "Select and copy the application reference manually."}
              </p>
            </div>
            <button type="button" aria-label="Dismiss notification" onClick={() => { setCopyNotice(null); copyButton.current?.focus(); }}
              className="rq-focus -mr-1 -mt-1 grid size-10 shrink-0 place-items-center rounded-lg text-secondary-foreground hover:bg-surface-secondary">
              <X aria-hidden size={18} />
            </button>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}

export function ApplicationPage({ confirmation = false }: { confirmation?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const { ready, unavailable, byJob } = useApplications();
  const [today, setToday] = useState("");
  useEffect(() => {
    const refresh = () => setToday(localDay(new Date()));
    const timer = window.setInterval(refresh, 30000);
    const initial = window.setTimeout(refresh, 0);
    return () => { clearInterval(timer); clearTimeout(initial); };
  }, []);
  const job = getPublishedJobById(id);
  const receipt = byJob.get(id);
  const error = unavailable ? "Demo storage is unavailable. Check your browser storage settings."
    : confirmation ? "No demo application was found for this job."
    : "This job is closed or unavailable.";

  return (
    <main className={`mx-auto w-full max-w-7xl space-y-3 px-4 py-3 text-sm text-navy md:px-8 ${motion.detailsPageEnter}`}>
      <nav aria-label="Breadcrumb" className="flex flex-wrap justify-between gap-3 text-[13px] text-secondary-foreground">
        <span>Candidate portal / <Link href="/jobs" className="rq-focus hover:underline">Find jobs</Link> / {confirmation ? "Confirmation" : "Apply"}</span>
        {job && <Link className="rq-focus font-semibold text-primary-hover hover:underline" href={`/jobs/${id}`}>← Back to job details</Link>}
      </nav>
      {!ready || !today ? <Skeleton className="h-64" /> : receipt ? (
        <Confirmation key={receipt.reference} existing={!confirmation} receipt={receipt} job={job} fallbackTitle={id} />
      ) : !confirmation && !unavailable && job && eligible(job, today) ? (
        <ApplicationWizard key={id} job={job} />
      ) : (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-6">
          <h1 className="text-xl font-bold">{error}</h1>{browse}
        </section>
      )}
    </main>
  );
}
