"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BriefcaseBusiness, CalendarDays, ChevronRight, FileText, Info, Search, X } from "lucide-react";
import { Skeleton } from "@/components/ui";
import { useApplications } from "../hooks/useApplications";
import { cvs, type Receipt } from "../services/application";
import { getPublishedJobById } from "../services/mockJobs";
import {
  applicationFilters, buildApplicationRows, countApplications, selectApplications, statusLabel,
  type ApplicationFilter, type ApplicationRow, type ApplicationSort,
} from "../utils/applicationHistory";
import styles from "./applicationHistory.module.css";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Colombo",
});

const companyColors: Record<string, string> = {
  LL: "bg-primary text-inverse",
  TS: "bg-accent text-navy",
  KS: "bg-ai-text text-inverse",
  PR: "bg-teal-hover text-inverse",
};

const statusStyles: Record<Receipt["status"], { badge: string; dot: string; level: number }> = {
  Applied: { badge: "bg-primary/10 text-primary-hover", dot: "bg-primary", level: 1 },
  "Under review": { badge: "bg-primary/10 text-primary-hover", dot: "bg-primary", level: 2 },
  Interview: { badge: "bg-accent/20 text-teal-hover", dot: "bg-teal-hover", level: 3 },
};

const metricItems = [
  { key: "All", label: "Total applications", icon: BriefcaseBusiness, tone: "bg-primary/10 text-primary" },
  { key: "Applied", label: "Applied", icon: FileText, tone: "bg-surface-secondary text-secondary-foreground" },
  { key: "Under review", label: "Under review", icon: Search, tone: "bg-ai/10 text-ai-text" },
  { key: "Interview", label: "Interview stage", icon: CalendarDays, tone: "bg-accent/20 text-teal-hover" },
] as const;

const columns = "@min-[58rem]:grid-cols-[minmax(0,1.35fr)_minmax(0,1.1fr)_minmax(0,.8fr)_minmax(0,1fr)_8rem]";

export function ApplicationStatus({ status }: { status: Receipt["status"] }) {
  const tone = statusStyles[status];
  return (
    <div className="min-w-0">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tone.badge}`}>
        <span aria-hidden className={`size-1.5 rounded-full ${tone.dot}`} />
        {statusLabel(status)}
      </span>
      <div aria-hidden className="mt-2 flex max-w-24 gap-1">
        {[1, 2, 3].map(level => (
          <span key={level} className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-border">
            {level <= tone.level && <span className={`block h-full rounded-full ${tone.dot} ${styles.progress}`} />}
          </span>
        ))}
      </div>
    </div>
  );
}

function ApplicationItem({ row }: { row: ApplicationRow }) {
  const { receipt, job } = row;
  const cv = cvs.find(item => item.id === receipt.cvId);
  return (
    <li className={`grid min-w-0 gap-3 px-4 py-3.5 @min-[58rem]:items-center ${columns} ${styles.row} hover:bg-primary/5 focus-within:bg-primary/5 motion-safe:transition-colors`}>
      <div className="flex min-w-0 items-center gap-3">
        <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-lg text-sm font-bold ${companyColors[job?.companyInitials ?? ""] ?? "bg-navy text-inverse"}`}>
          {job?.companyInitials || <BriefcaseBusiness size={18} />}
        </span>
        <div className="min-w-0 wrap-anywhere">
          <p className="font-bold leading-snug text-navy">{job?.title ?? "Job details unavailable"}</p>
          {job && <p className="mt-1 text-xs text-secondary-foreground">{job.company}</p>}
        </div>
      </div>
      <div className="min-w-0">
        <p className="mb-1 text-xs text-secondary-foreground @min-[58rem]:hidden">Application reference</p>
        <p className="select-all break-all font-mono text-xs font-semibold text-navy">{receipt.reference}</p>
      </div>
      <div className="min-w-0">
        <p className="mb-1 text-xs text-secondary-foreground @min-[58rem]:hidden">Submitted</p>
        <time className="text-[13px] font-semibold text-navy" dateTime={receipt.submittedAt}>
          {dateFormat.format(new Date(receipt.submittedAt))}
        </time>
        {cv && <p className="mt-1 text-xs text-secondary-foreground wrap-anywhere">{cv.name} · v{cv.version}</p>}
      </div>
      <div>
        <p className="mb-1 text-xs text-secondary-foreground @min-[58rem]:hidden">Status</p>
        <ApplicationStatus status={receipt.status} />
      </div>
      <Link
        href={`/candidate/applications/${encodeURIComponent(receipt.reference)}`}
        aria-label={`View details for ${job?.title ?? "application"} (${receipt.reference})`}
        className="rq-focus group inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-primary-hover hover:border-primary/40 hover:bg-primary/5 motion-safe:transition-colors"
      >
        View details <ChevronRight aria-hidden size={15} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
}

export function MyApplications() {
  const { ready, unavailable, byJob } = useApplications();
  const [filter, setFilter] = useState<ApplicationFilter>("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ApplicationSort>("newest");

  const rows = useMemo(() => buildApplicationRows(byJob.values(), getPublishedJobById), [byJob]);
  const counts = useMemo(() => countApplications(rows), [rows]);
  const visible = useMemo(() => selectApplications(rows, filter, search, sort), [rows, filter, search, sort]);

  function resetFilters() {
    setFilter("All");
    setSearch("");
    setSort("newest");
  }

  return (
    <main className={`mx-auto w-full max-w-7xl space-y-4 px-4 py-6 text-sm text-navy md:px-8 ${styles.enter}`}>
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div>
          <p className="text-xs text-secondary-foreground">Candidate portal / My applications</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]">My applications</h1>
          <p className="mt-1 text-sm text-secondary-foreground">Track your applications and their latest status.</p>
          <p className="mt-2 text-xs text-secondary-foreground">Demo data · No live employer updates</p>
        </div>
        <Link href="/jobs" className="rq-focus inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 font-semibold text-inverse hover:bg-primary-hover motion-safe:transition-colors">
          <Search aria-hidden size={16} /> Find more jobs
        </Link>
      </header>

      {!ready ? (
        <div role="status" className="space-y-4">
          <p className="sr-only">Loading demo applications…</p>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {metricItems.map(({ key }) => <Skeleton key={key} className="h-20" />)}
          </div>
          <Skeleton className="h-64" />
        </div>
      ) : (
        <>
          {unavailable && (
            <p role="status" className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-[13px] text-navy">
              <Info aria-hidden size={17} className="shrink-0 text-warning-text" />
              Demo storage could not be read. Only available demo applications appear below; this list may be incomplete.
            </p>
          )}
          <section aria-label="Application summary" className="@container">
            <dl className="grid grid-cols-2 gap-3 @min-[49rem]:grid-cols-4">
              {metricItems.map(({ key, label, icon: Icon, tone }) => (
                <div key={key} className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:items-center sm:gap-3">
                  <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-lg ${tone}`}><Icon size={20} /></span>
                  <div className="min-w-0">
                    <dt className="text-xs leading-snug text-secondary-foreground">{label}</dt>
                    <dd className="mt-1 text-2xl font-bold leading-none tabular-nums">{counts[key]}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>

          <section aria-label="Application history" className="@container rounded-xl border border-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3 sm:p-4">
              <div role="group" aria-label="Filter applications by status" className="grid w-full grid-cols-2 gap-1 rounded-lg bg-surface-secondary p-1 @min-[33rem]:flex @min-[33rem]:w-auto @min-[33rem]:flex-wrap">
                {applicationFilters.map(name => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={filter === name}
                    onClick={() => setFilter(name)}
                    className="rq-focus min-h-10 rounded-md px-2.5 text-xs font-semibold text-secondary-foreground hover:text-primary-hover aria-pressed:bg-surface aria-pressed:text-primary-hover aria-pressed:shadow-sm motion-safe:transition-colors"
                  >
                    {name} ({counts[name]})
                  </button>
                ))}
              </div>
              <div className="flex min-w-0 w-full flex-wrap items-center gap-2 @min-[50rem]:w-auto">
                <div className="relative min-w-0 grow basis-52">
                  <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary-foreground" size={16} />
                  <input type="text" aria-label="Search job, company or application reference" value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Search job, company or reference"
                    className="rq-focus min-h-11 w-full rounded-lg border border-border bg-surface pl-9 pr-10 text-xs text-navy placeholder:text-secondary-foreground"
                  />
                  {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}
                    className="rq-focus absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-secondary-foreground hover:bg-surface-secondary"><X aria-hidden size={16} /></button>}
                </div>
                <select aria-label="Sort applications" value={sort} onChange={event => setSort(event.target.value as ApplicationSort)}
                  className="rq-focus min-h-11 max-w-full grow rounded-lg border border-border bg-surface px-3 text-xs text-navy @min-[50rem]:grow-0">
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="job">Job title A–Z</option>
                </select>
              </div>
            </div>

            {visible.length > 0 ? (
              <>
                <div aria-hidden className={`hidden gap-3 border-b border-border bg-surface-secondary px-4 py-2.5 text-xs font-semibold text-secondary-foreground @min-[58rem]:grid ${columns}`}>
                  <span>Job</span><span>Application reference</span><span>Submitted (Sri Lanka)</span><span>Status</span><span className="min-w-24 text-center">Action</span>
                </div>
                <ul aria-label="Applications" className="divide-y divide-border">
                  {visible.map(row => <ApplicationItem key={row.receipt.reference} row={row} />)}
                </ul>
              </>
            ) : (
              <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
                <span aria-hidden className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary"><FileText size={23} /></span>
                <h2 className="text-base font-bold">{rows.length ? "No matching applications" : unavailable ? "No available demo applications" : "No applications yet"}</h2>
                <p className="max-w-sm text-[13px] text-secondary-foreground">
                  {rows.length ? "Try a different search or status filter." : unavailable ? "Check browser storage and reload." : "Find a job and submit a demo application to see its status here."}
                </p>
                {rows.length ? (
                  <button type="button" onClick={resetFilters} className="rq-focus min-h-11 rounded-lg border border-border bg-surface px-4 font-semibold text-primary-hover hover:bg-primary/5">Reset filters</button>
                ) : (
                  <Link href="/jobs" className="rq-focus inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-semibold text-inverse hover:bg-primary-hover">Find jobs <ArrowRight aria-hidden size={16} /></Link>
                )}
              </div>
            )}
            <p role="status" className="border-t border-border px-4 py-3 text-xs text-secondary-foreground">Showing {visible.length} of {rows.length} applications</p>
          </section>
        </>
      )}
    </main>
  );
}
