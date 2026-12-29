"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { Bookmark, List, MapPin } from "lucide-react";
import { Button, Card, EmptyState, Input, Pagination, SearchInput, Select } from "@/components/ui";
import { demo, demoScore } from "../services/demoCandidate";
import type { Job } from "../types/job";
import {
  filterJobs, initialFilters, refineJobs, sortJobs, sortLabels, type Order, type Selection,
} from "../utils/filterJobs";
import { JobCard } from "./JobCard";
import { JobFilters } from "./JobFilters";
import { Recommendations } from "./Recommendations";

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
  const [view, setView] = useState<"all" | "saved" | "applied">("all");
  const [saved, setSaved] = useState(() => jobs.filter((job) => demo[job.id]?.saved).map((job) => job.id));
  const [page, setPage] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);

  const applied = jobs.filter((job) => demo[job.id]?.application);
  const visible = view === "applied" ? applied : view === "saved" ? jobs.filter((job) => saved.includes(job.id)) : jobs;
  const results = filterJobs(visible, { ...initialFilters, keyword: query.keyword })
    .filter((job) => job.location.toLowerCase().includes(query.location.toLowerCase()));
  const matches = sortJobs(refineJobs(results, filters, today), order, demoScore);
  const totalPages = Math.ceil(matches.length / pageSize);
  const current = Math.min(page, totalPages || 1);
  const start = (current - 1) * pageSize;

  function reset(next: typeof view = "all") {
    setView(next);
    setQuery(empty);
    setDraft(empty);
    setFilters({});
    setOrder("match");
    setPage(1);
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <nav aria-label="Breadcrumb" className="type-body-sm text-secondary-foreground">
            <Link href="/" className="rq-focus hover:underline">Home</Link> / Find jobs
          </nav>
          <h1 className="type-page-title">Find jobs</h1>
          <p className="type-body-sm text-secondary-foreground">
            Explore roles in Sri Lanka. Matches, saved jobs and applications are local demos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="border-border aria-pressed:bg-primary/10" leftIcon={<Bookmark />}
            aria-pressed={view === "saved"} onClick={() => reset(view === "saved" ? "all" : "saved")}>
            Saved jobs ({saved.length})
          </Button>
          <Button leftIcon={<List />} aria-pressed={view === "applied"} className="aria-pressed:bg-primary-active"
            onClick={() => reset(view === "applied" ? "all" : "applied")}>
            My applications ({applied.length})
          </Button>
        </div>
      </div>

      <Card className="rounded-lg p-3 shadow-none">
        <form role="search" aria-label="Find jobs" className="grid gap-2 sm:grid-cols-[1.7fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery({ keyword: draft.keyword.trim(), location: draft.location.trim() });
            setPage(1);
          }}>
          <SearchInput aria-label="Keywords" placeholder="Job title, company or skill" className="border-border"
            value={draft.keyword} onChange={(event) => setDraft({ ...draft, keyword: event.target.value })} />
          <Input aria-label="Location" placeholder="Location or remote" leadingIcon={<MapPin />} className="border-border"
            value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} />
          <Button type="submit" className="px-6">Search</Button>
        </form>
      </Card>
      <JobFilters jobs={jobs} results={results} filters={filters} today={today}
        onChange={(next) => { setFilters(next); setPage(1); }} />
      {view === "all" && <Recommendations jobs={jobs} />}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 ref={heading} tabIndex={-1} className="rq-focus scroll-mt-4 wrap-anywhere text-sm text-secondary-foreground">
            <span aria-live="polite" aria-atomic="true">
              <strong className="text-base text-foreground">
                {matches.length} {view === "saved" ? "saved " : view === "applied" ? "applied " : ""}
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
        <EmptyState title="No matching jobs" description="Try a different search or return to all jobs."
          action={<Button onClick={() => reset()}>Reset filters</Button>} />
      ) : (
        <>
          <ul className="space-y-3">
            {matches.slice(start, start + pageSize).map((job) => (
              <li key={job.id}>
                <JobCard job={job} today={today} saved={saved.includes(job.id)} toggle={() => {
                  setSaved((ids) => ids.includes(job.id) ? ids.filter((id) => id !== job.id) : [...ids, job.id]);
                  if (view === "saved") setPage(1);
                }} />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3">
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
