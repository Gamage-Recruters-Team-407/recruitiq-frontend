"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { Skeleton } from "@/components/ui";
import { useApplications } from "../hooks/useApplications";
import { cvs } from "../services/application";
import { getPublishedJobById } from "../services/mockJobs";
import { ApplicationStatus } from "./MyApplications";
import styles from "./applicationHistory.module.css";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo",
});

export function ApplicationReceiptDetail() {
  const { id } = useParams<{ id: string }>();
  const { ready, unavailable, byJob } = useApplications();
  const receipt = Array.from(byJob.values()).find(item => item.reference === id);
  const job = receipt ? getPublishedJobById(receipt.jobId) : undefined;
  const cv = receipt ? cvs.find(item => item.id === receipt.cvId) : undefined;

  return (
    <main className={`mx-auto w-full max-w-4xl space-y-4 px-4 py-6 text-sm text-navy md:px-8 ${styles.enter}`}>
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-3 text-xs text-secondary-foreground">
        <span>Candidate portal / My applications / Details</span>
        <Link href="/candidate/applications" className="rq-focus inline-flex items-center gap-1.5 font-semibold text-primary-hover hover:underline">
          <ArrowLeft aria-hidden size={15} /> Back to my applications
        </Link>
      </nav>

      {!ready ? <Skeleton className="h-64" /> : !receipt ? (
        <section className="space-y-3 rounded-xl border border-border bg-surface p-6">
          <h1 className="text-xl font-bold">{unavailable ? "Demo applications unavailable" : "Application not found"}</h1>
          <p className="text-secondary-foreground">{unavailable ? "Check browser storage and try again." : "This reference does not match an available demo application."}</p>
        </section>
      ) : (
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 wrap-anywhere">
              <p className="text-xs font-semibold text-secondary-foreground">Demo application details</p>
              <h1 className="mt-1 text-2xl font-bold leading-snug">{job?.title ?? "Job details unavailable"}</h1>
              {job && <p className="mt-1 text-secondary-foreground">{job.company}</p>}
            </div>
            <ApplicationStatus status={receipt.status} />
          </header>
          <dl className="divide-y divide-border rounded-xl border border-border px-3 sm:px-4">
            <div className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center">
              <dt className="text-secondary-foreground">Application reference</dt>
              <dd className="select-all break-all font-mono text-xs font-semibold">{receipt.reference}</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center">
              <dt className="text-secondary-foreground">Submitted (Sri Lanka)</dt>
              <dd className="font-semibold"><time dateTime={receipt.submittedAt}>{dateFormat.format(new Date(receipt.submittedAt))}</time></dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center">
              <dt className="text-secondary-foreground">Selected CV</dt>
              <dd className="font-semibold">{cv ? `${cv.name} · v${cv.version}` : "CV version unavailable"}</dd>
            </div>
          </dl>
          <p className="flex items-start gap-2.5 rounded-lg bg-ai/10 p-3 text-[13px] leading-relaxed text-navy">
            <Info aria-hidden size={17} className="mt-0.5 shrink-0 text-ai-text" />
            Demo receipt only. No application was sent to an employer. Activity timeline, interview schedules and withdrawal are not available yet.
          </p>
          {job && (
            <Link href={`/jobs/${encodeURIComponent(job.id)}`} className="rq-focus inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 font-semibold text-primary-hover hover:bg-primary/5">
              View job details
            </Link>
          )}
        </section>
      )}
    </main>
  );
}
