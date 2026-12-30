"use client";

import Link from "next/link";
import { useState } from "react";
import { Archive, Clock, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Select,
  Skeleton,
} from "@/components/ui";
import { useSavedJobs } from "../hooks/useSavedJobs";
import { formatDate } from "../utils/jobDetails";
import {
  localDay,
  selectSaved,
  tabs,
  type SavedRow,
  type Sort,
  type Tab,
} from "../utils/savedJobs";

const emptyTitles = {
  All: "No saved jobs yet",
  "Not applied": "No open bookmarks awaiting an application",
  Applied: "No saved jobs with an active demo application",
  Closed: "No recently closed bookmarks",
};

const colors: Record<string, string> = {
  LL: "bg-primary text-inverse",
  TS: "bg-accent text-navy",
  KS: "bg-ai-text text-inverse",
  PR: "bg-teal-hover text-inverse",
};

function SavedItem({
  row,
  remove,
}: {
  row: SavedRow;
  remove: () => void;
}) {
  const { job, application, match, closed, soon, savedAt } = row;
  const listing = job.status === "published" ? job : null;
  const title = listing?.title ?? "Closed job";
  const [notice, setNotice] = useState("");

  return (
    <li
      className={`grid items-center gap-3 p-4 md:grid-cols-[1fr_auto] xl:grid-cols-[minmax(0,2fr)_minmax(10rem,1fr)_auto_auto] ${
        closed ? "bg-background" : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden
          className={`grid size-11 shrink-0 place-items-center rounded-lg text-base font-bold ${
            closed
              ? "bg-muted text-inverse"
              : colors[listing?.companyInitials ?? ""] ??
                "bg-navy text-inverse"
          }`}
        >
          {listing?.companyInitials ?? <Archive size={18} />}
        </span>

        <div className="min-w-0 wrap-anywhere">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold">
              {listing ? (
                <Link
                  className="rq-focus hover:text-primary hover:underline"
                  href={`/jobs/${job.id}`}
                >
                  {title}
                </Link>
              ) : (
                title
              )}
            </h2>

            {closed && <Badge>Closed</Badge>}

            {soon && (
              <Badge variant="warning">Closing soon</Badge>
            )}

            {application && (
              <Badge
                variant={
                  application === "Interview"
                    ? "success"
                    : "information"
                }
              >
                Applied · {application}
              </Badge>
            )}
          </div>

          {listing && (
            <p className="mt-1 type-body-sm text-secondary-foreground">
              {listing.company} · {listing.location}
              {listing.location !== listing.arrangement &&
                ` · ${listing.arrangement}`}
            </p>
          )}
        </div>
      </div>

      <div>
        <p className="font-semibold">
          {closed ? "Closed on" : "Closes"}{" "}
          <time dateTime={job.closesAt}>
            {formatDate(job.closesAt)}
          </time>
        </p>

        <p className="text-secondary-foreground">
          Saved{" "}
          <time dateTime={savedAt}>
            {formatDate(localDay(new Date(savedAt)))}
          </time>
        </p>
      </div>

      <div>
        {match != null && (
          <Badge className="rounded-sm bg-ai/10 text-ai-text">
            Demo · {match}% match
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          className="border-border px-3 text-secondary-foreground hover:text-error-text"
          aria-label={`Remove ${title} from saved jobs`}
          onClick={remove}
        >
          <Trash2 aria-hidden />
        </Button>

        <Button
          disabled={closed}
          variant={closed || application ? "outline" : "primary"}
          className="min-w-40 grow border-border disabled:bg-surface-secondary disabled:text-secondary-foreground disabled:opacity-100"
          onClick={() =>
            setNotice(
              application
                ? "Application details are unavailable in this demo."
                : "Applications are unavailable in this demo."
            )
          }
        >
          {closed
            ? "Applications closed"
            : application
              ? "View application"
              : "Apply now"}
        </Button>
      </div>

      <p
        role="status"
        className="col-span-full text-secondary-foreground empty:hidden md:text-right"
      >
        {notice}
      </p>
    </li>
  );
}

export function SavedJobs() {
  const { rows, today, temporary, removeSaved } = useSavedJobs();

  const [tab, setTab] = useState<Tab>("All");
  const [sort, setSort] = useState<Sort>("closing");
  const [message, setMessage] = useState("");

  const visible = selectSaved(rows, tab, sort);

  const warning = selectSaved(
    rows,
    "Not applied",
    "closing"
  ).find((row) => row.soon);

  return (
    <div className="space-y-4 pb-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="type-body-sm text-secondary-foreground">
            Candidate portal / Saved jobs
          </p>

          <h1 className="type-page-title">Saved jobs</h1>

          <p className="type-body-sm text-secondary-foreground">
            {temporary
              ? "Storage unavailable. Bookmarks last until reload."
              : "Bookmarks are saved in this browser."}{" "}
            Jobs, scores and applications are demo data.
          </p>
        </div>

        <Link
          href="/jobs"
          className="rq-focus inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-semibold hover:bg-surface-secondary"
        >
          Browse more jobs
        </Link>
      </header>

      {warning && warning.job.status === "published" && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/50 bg-warning/10 px-5 py-4">
          <Clock aria-hidden size={18} />

          <p className="grow basis-64">
            <strong>
              {warning.job.title} at {warning.job.company} closes{" "}
              {warning.days === 0
                ? "today"
                : warning.days === 1
                  ? "tomorrow"
                  : `in ${warning.days} days`}
              .
            </strong>{" "}
            No demo application yet.
          </p>

          <Link
            className="rq-focus font-semibold text-primary-hover hover:underline"
            href={`/jobs/${warning.job.id}`}
          >
            View job →
          </Link>
        </div>
      )}

      <span className="sr-only" role="status">
        {message}
      </span>

      {!today ? (
        <Skeleton className="h-64" />
      ) : (
        <Card className="rounded-lg shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
            <div
              role="group"
              aria-label="Filter saved jobs"
              className="flex flex-wrap gap-1 rounded-lg bg-surface-secondary p-1"
            >
              {tabs.map((name) => (
                <Button
                  key={name}
                  size="sm"
                  variant="ghost"
                  aria-pressed={name === tab}
                  className="text-secondary-foreground aria-pressed:bg-surface aria-pressed:text-navy aria-pressed:shadow-sm"
                  onClick={() => setTab(name)}
                >
                  {name} ({selectSaved(rows, name, sort).length})
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-secondary-foreground">
              Sort by

              <Select
                aria-label="Sort by"
                className="border-border text-sm"
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value as Sort)
                }
                options={[
                  {
                    value: "closing",
                    label: "Closing date",
                  },
                  {
                    value: "recent",
                    label: "Recently saved",
                  },
                  {
                    value: "match",
                    label: "Demo match",
                  },
                ]}
              />
            </div>
          </div>

          {visible.length ? (
            <ul className="divide-y divide-border">
              {visible.map((row) => (
                <SavedItem
                  key={row.job.id}
                  row={row}
                  remove={() => {
                    removeSaved(row.job.id);

                    setMessage(
                      `${
                        row.job.status === "published"
                          ? row.job.title
                          : "Closed job"
                      } removed from saved jobs.`
                    );
                  }}
                />
              ))}
            </ul>
          ) : (
            <EmptyState
              title={emptyTitles[tab]}
              action={
                tab === "All" ? (
                  <Link
                    href="/jobs"
                    className="rq-focus font-semibold text-primary"
                  >
                    Find jobs
                  </Link>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => setTab("All")}
                  >
                    Show all saved jobs
                  </Button>
                )
              }
            />
          )}

          <p className="border-t border-border px-4 py-3 text-secondary-foreground">
            Saved jobs that close are kept here for 30 days.
          </p>
        </Card>
      )}
    </div>
  );
}