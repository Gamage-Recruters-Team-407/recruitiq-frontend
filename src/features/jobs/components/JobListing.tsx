"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { Bookmark, List, MapPin, X } from "lucide-react";
import { Button, Card, EmptyState, Input, Pagination, SearchInput, Select } from "@/components/ui";
import { useApplications } from "../hooks/useApplications";
import { demoScore } from "../services/demoCandidate";
import type { Job } from "../types/job";
import {
  facets, filterJobs, initialFilters, refineJobs, sortJobs, sortLabels, type Facet, type Order, type Selection,
} from "../utils/filterJobs";
import { JobCard } from "./JobCard";
import { useSavedJobs } from "../hooks/useSavedJobs";
import { JobFilters } from "./JobFilters";
import { Recommendations } from "./Recommendations";
import motion from "./jobMotion.module.css";

const pageSize = 5;
const empty = { keyword: "", location: "" };
const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Colombo" });

function watchDate(refresh: () => void) {
  const timer = window.setInterval(refresh, 60000);
  return () => window.clearInterval(timer);
}

export function JobListing({ jobs }: { jobs: Job[] }) {
  const today = useSyncExternalStore(watchDate, () => calendar.format(), () => "");
  const [draft, setDraft] = useState(empty);
  const [query, setQuery] = useState(empty);
  const [filters, setFilters] = useState<Selection>({});
  const [order, setOrder] = useState<Order>("match");
  const [view, setView] = useState<"all" | "applied">("all");
  const { saved, toggleSaved } = useSavedJobs();
  const [page, setPage] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);

  const { byJob } = useApplications();
  const applied = jobs.filter((job) => byJob.has(job.id));
  const visible = view === "applied" ? applied : jobs;
  const results = filterJobs(visible, { ...initialFilters, keyword: query.keyword })
    .filter((job) => job.location.toLowerCase().includes(query.location.toLowerCase()));
  const matches = sortJobs(refineJobs(results, filters, today), order, demoScore);
  const totalPages = Math.ceil(matches.length / pageSize);
  const current = Math.min(page, totalPages || 1);
  const start = (current - 1) * pageSize;

  const activeFilters = (Object.keys(facets) as Facet[]).flatMap((field) =>
    (filters[field] ?? []).map((value) => ({ field, value }))
  );

  function clearSearch() {
    setDraft(empty);
    setQuery(empty);
    setPage(1);
  }

  function reset(next: typeof view = "all") {
    setView(next);
    setQuery(empty);
    setDraft(empty);
    setFilters({});
    setOrder("match");
    setPage(1);
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-border bg-linear-to-br from-surface via-surface to-primary/5 p-4 sm:p-6">
        <div>
          <nav aria-label="Breadcrumb" className="type-body-sm text-secondary-foreground">
            <Link href="/" className="rq-focus hover:underline">Home</Link> / Find jobs
          </nav>
          <h1 className="type-page-title mt-2">Find jobs</h1>
          <p className="type-body-sm text-secondary-foreground">
            Explore roles in Sri Lanka. Matches, saved jobs and applications are local demos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/candidate/saved-jobs" className="rq-focus inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-semibold hover:border-primary/40 hover:bg-primary/5 motion-safe:transition-colors motion-safe:duration-fast">
            <Bookmark aria-hidden size={18} /> Saved jobs ({saved.length})
          </Link>
          <Button leftIcon={<List />} aria-pressed={view === "applied"} className="aria-pressed:bg-primary-active"
            onClick={() => reset(view === "applied" ? "all" : "applied")}>
            My applications ({applied.length})
          </Button>
        </div>
      </div>

      <Card className="rounded-xl p-3 shadow-sm sm:p-4">
        <form role="search" aria-label="Find jobs" className="grid gap-2 sm:grid-cols-[1.7fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery({ keyword: draft.keyword.trim(), location: draft.location.trim() });
            setPage(1);
          }}>
          <SearchInput aria-label="Keywords" placeholder="Job title, company or skill" className="border-border motion-safe:transition-colors motion-safe:duration-fast focus-within:border-primary"
            value={draft.keyword} onChange={(event) => setDraft({ ...draft, keyword: event.target.value })} />
          <Input aria-label="Location" placeholder="Location or remote" leadingIcon={<MapPin />} className="border-border motion-safe:transition-colors motion-safe:duration-fast focus-within:border-primary"
            value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} />
          <Button type="submit" className="px-6 motion-safe:transition-transform motion-safe:active:scale-95">Search</Button>
        </form>
      </Card>
      <JobFilters jobs={jobs} results={results} filters={filters} today={today}
        onChange={(next) => { setFilters(next); setPage(1); }} />
      {(activeFilters.length > 0 || query.keyword || query.location || draft.keyword || draft.location) && (
        <div role="group" className="flex flex-wrap items-center gap-2" aria-label="Active search and filters">
          {(query.keyword || query.location || draft.keyword || draft.location) && (
            <Button variant="outline" size="sm" className="text-primary" onClick={() => { clearSearch(); heading.current?.focus(); }}>
              <X aria-hidden size={14} /> Clear search
            </Button>
          )}
          {activeFilters.map(({ field, value }) => (
            <button key={JSON.stringify([field, value])} type="button"
              aria-label={`Remove ${facets[field]} filter: ${value}`}
              className="rq-focus inline-flex min-h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 text-xs font-medium text-primary-hover hover:bg-primary/10 motion-safe:transition-colors motion-safe:duration-fast"
              onClick={() => {
                setFilters((prev) => ({ ...prev, [field]: (prev[field] ?? []).filter((item) => item !== value) }));
                setPage(1);
                heading.current?.focus();
              }}>
              <span className="min-w-0 wrap-anywhere">{facets[field]}: {value}</span>
              <X aria-hidden size={14} className="shrink-0" />
            </button>
          ))}
        </div>
      )}
      {view === "all" && <Recommendations jobs={jobs} />}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 ref={heading} tabIndex={-1} className="rq-focus scroll-mt-4 wrap-anywhere text-sm text-secondary-foreground">
            <span aria-live="polite" aria-atomic="true">
              <strong className="text-base text-foreground">
                {matches.length} {view === "applied" ? "applied " : ""}
                {matches.length === 1 ? "job" : "jobs"}
              </strong>
              {query.keyword && ` for “${query.keyword}”`}
              {query.location && ` in ${query.location}`}
              {view !== "all" && " · Demo"}
              <span className="sr-only"> Page {current}</span>
            </span>
          </h2>
          <Button variant="ghost" size="sm" className="text-primary" onClick={() => reset()}>Reset filters</Button>
        </div>
        <div className="flex items-center gap-2 text-sm text-secondary-foreground">
          Sort by
          <Select aria-label="Sort by" className="border-border text-sm" value={order}
            options={Object.entries(sortLabels).map(([value, label]) => ({ value, label }))}
            onChange={(event) => { setOrder(event.target.value as Order); setPage(1); }} />
        </div>
      </div>

      {!matches.length ? (
        <Card className="rounded-xl p-4 shadow-none">
          <EmptyState title="No matching jobs" description="Try a different search or return to all jobs."
            action={<Button onClick={() => reset()}>Reset filters</Button>} />
        </Card>
      ) : (
        <>
          <ul key={`${current}:${matches.slice(start, start + pageSize).map((job) => job.id).join(",")}`} className="space-y-3">
            {matches.slice(start, start + pageSize).map((job, index) => (
              <li key={job.id} className={motion.enter} style={{ animationDelay: `${index * 45}ms` }}>
                <JobCard job={job} application={byJob.get(job.id)?.status} today={today} saved={saved.includes(job.id)} toggle={() => {
                  toggleSaved(job.id);
                }} />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3">
            <p className="type-body-sm text-secondary-foreground">
              Showing {start + 1}–{Math.min(start + pageSize, matches.length)} of {matches.length}
            </p>
            <Pagination page={current} totalPages={totalPages}
              onPageChange={(next) => { setPage(next); heading.current?.focus(); }} />
          </div>
        </>
      )}
    </div>
  );
}
