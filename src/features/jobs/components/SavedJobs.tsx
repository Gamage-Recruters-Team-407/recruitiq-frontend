"use client";

import { useRouter } from "next/navigation";
import { useApplications } from "../hooks/useApplications";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Archive, ArrowRight, Bookmark, Check, Clock, Info, Trash2, Undo2, X } from "lucide-react";
import { Button, EmptyState, Select, Skeleton } from "@/components/ui";
import { useSavedJobs } from "../hooks/useSavedJobs";
import { formatDate } from "../utils/jobDetails";
import { localDay, selectSaved, tabs, type SavedRow, type Sort, type Tab } from "../utils/savedJobs";
import { MatchRing } from "./MatchRing";
import motion from "./jobMotion.module.css";
import savedMotion from "./savedJobsMotion.module.css";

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

function rowTitle(row: SavedRow) {
  return row.job.status === "published" ? row.job.title : "Closed job";
}

function RemoveDialog({ row, cancel, confirm }: {
  row: SavedRow;
  cancel: () => void;
  confirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    cancelRef.current?.focus();
    return () => { if (dialog.open) dialog.close(); };
  }, []);

  const listing = row.job.status === "published" ? row.job : null;

  function closeDialog() {
    ref.current?.close();
    cancel();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="remove-saved-title"
      aria-describedby="remove-saved-description remove-saved-note"
      onCancel={(event) => { event.preventDefault(); closeDialog(); }}
      className={`fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-h-[calc(100dvh_-_2rem)] max-w-[420px] overflow-y-auto rounded-2xl border border-border bg-surface p-5 text-foreground shadow-xl backdrop:bg-navy/45 backdrop:backdrop-blur-[2px] sm:p-6 ${motion.enter}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="remove-saved-title" className="pt-1 text-xl font-bold leading-snug tracking-tight text-navy">
          Remove saved job?
        </h2>
        <button
          type="button"
          aria-label="Close remove saved job dialog"
          onClick={closeDialog}
          className="rq-focus -mr-1 -mt-1 grid size-10 shrink-0 place-items-center rounded-lg text-secondary-foreground hover:bg-surface-secondary hover:text-navy motion-safe:transition-colors"
        >
          <X aria-hidden size={19} />
        </button>
      </div>
      <p id="remove-saved-description" className="mt-2 text-sm leading-relaxed text-secondary-foreground">
        Are you sure you want to remove this job from your saved list?
      </p>

      <div className="mt-4 flex min-w-0 items-start gap-3 rounded-xl border border-border bg-surface-secondary/60 p-3">
        <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-xl text-sm font-bold ${row.closed ? "bg-muted text-inverse" : colors[listing?.companyInitials ?? ""] ?? "bg-navy text-inverse"}`}>
          {listing?.companyInitials ?? <Archive size={18} />}
        </span>
        <div className="min-w-0 flex-1 wrap-anywhere">
          <p className="text-sm font-bold leading-snug text-navy">{rowTitle(row)}</p>
          {listing && (
            <p className="mt-1 text-xs leading-relaxed text-secondary-foreground">
              {listing.company} · {listing.arrangement}
            </p>
          )}
          {(row.closed || row.soon || row.application) && (
            <div className="mt-2"><JobStatus {...row} /></div>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-primary/15 bg-primary/5 p-3">
        <Info aria-hidden size={17} className="mt-0.5 shrink-0 text-primary" />
        <p id="remove-saved-note" className="text-[13px] leading-relaxed text-secondary-foreground">
          Removing this bookmark will not withdraw or affect an existing application.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-2 border-t border-border pt-4 sm:grid-cols-2">
        <button
          ref={cancelRef}
          type="button"
          onClick={closeDialog}
          className="rq-focus min-h-11 rounded-lg border border-border bg-surface px-3 text-sm font-semibold text-navy hover:bg-surface-secondary motion-safe:transition-colors motion-safe:active:scale-[0.98]"
        >
          Keep job
        </button>
        <button
          type="button"
          onClick={() => { ref.current?.close(); confirm(); }}
          className="rq-focus inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-error-text px-3 text-sm font-semibold text-inverse hover:opacity-90 motion-safe:transition motion-safe:active:scale-[0.98]"
        >
          Remove job
        </button>
      </div>
    </dialog>
  );
}

function JobStatus({ closed, soon, application }: SavedRow) {
  if (!closed && !soon && !application) return null;

  const status = closed
    ? { label: "Closed", tone: "bg-muted/20", dot: "bg-muted" }
    : application === "Interview"
      ? { label: "Applied · Interview", tone: "bg-accent/25", dot: "bg-teal-hover" }
      : application
        ? { label: application === "Applied" ? application : `Applied · ${application}`, tone: "bg-primary/20", dot: "bg-primary" }
        : { label: "Closing soon", tone: "bg-warning/25", dot: "bg-warning" };

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-tight text-navy ${status.tone}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${status.dot}`}
      />
      {!closed && application && <span className="sr-only">Demo </span>}
      {status.label}
    </span>
  );
}

function SavedItem({ row, remove, leaving = false }: {
  row: SavedRow;
  remove: () => void;
  leaving?: boolean;
}) {
  const { job, application, match, closed, soon, savedAt } = row;
  const listing = job.status === "published" ? job : null;
  const title = rowTitle(row);
  const router = useRouter();

  return (
    <li inert={leaving} aria-hidden={leaving || undefined}
      className={`group relative isolate grid min-w-0 items-center gap-3 px-4 py-3.5 ${savedMotion.row} ${closed ? "bg-surface-secondary/70" : "bg-surface hover:bg-primary/5 focus-within:bg-primary/5"} ${leaving ? savedMotion.leaving : motion.enter}`}>
      <div className="col-span-full flex min-w-0 items-center gap-3 @min-[55rem]:col-span-1">
        <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-xl font-bold shadow-sm ${closed ? "bg-muted text-inverse" : colors[listing?.companyInitials ?? ""] ?? "bg-navy text-inverse"}`}>
          {listing?.companyInitials ?? <Archive size={18} />}
        </span>
        <div className="min-w-0 wrap-anywhere">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-bold text-navy">
              {listing ? (
                <Link href={`/jobs/${job.id}`} className="rq-focus rounded-sm no-underline group-hover:text-primary after:absolute after:inset-0 after:z-10 after:cursor-pointer after:rounded-xl after:content-['']">
                  {title}
                </Link>
              ) : title}
            </h2>
            <JobStatus {...row} />
          </div>
          {listing && (
            <p className="mt-1 type-body-sm text-secondary-foreground">
              {listing.company} · {listing.location}
              {listing.location !== listing.arrangement && ` · ${listing.arrangement}`}
            </p>
          )}
        </div>
      </div>

      <div className="min-w-0 wrap-anywhere text-[13px] tabular-nums">
        <p className={soon ? "font-bold text-warning-text" : "font-semibold text-navy"}>
          {closed ? "Closed on" : "Closes"} <time dateTime={job.closesAt}>{formatDate(job.closesAt)}</time>
        </p>
        <p className="mt-1 text-secondary-foreground">Saved <time dateTime={savedAt}>{formatDate(localDay(new Date(savedAt)))}</time></p>
      </div>

      <div className={savedMotion.match}>
        {match != null && (
          <div className="flex items-center gap-2">
            <MatchRing score={match} size={46} strokeWidth={4.5} animateCount={!leaving} />
            <span className="max-w-12 text-xs font-semibold text-ai-text">Demo match</span>
          </div>
        )}
      </div>

      <div className={`relative z-20 flex min-w-0 flex-wrap items-center gap-2 ${savedMotion.actions}`}>
        <Button variant="outline" className="min-h-11 border-border px-3 text-secondary-foreground hover:border-error/40 hover:bg-error/5 hover:text-error-text motion-safe:transition-colors motion-safe:active:scale-95"
          aria-label={`Remove ${title} from saved jobs`} onClick={remove}>
          <Trash2 aria-hidden />
        </Button>
        <Button disabled={closed} variant={closed || application ? "outline" : "primary"}
          className={`min-h-11 min-w-0 flex-1 px-2 text-[13px] disabled:border-transparent disabled:bg-muted/15 disabled:text-secondary-foreground disabled:opacity-100 motion-safe:transition-transform motion-safe:active:scale-95 ${application ? "border-primary text-primary-hover" : ""}`}
          onClick={() => router.push(`/candidate/apply/${job.id}${application ? "/confirmation" : ""}`)}>
          {closed ? "Applications closed" : application ? "View application" : "Apply now"}
        </Button>
      </div>
    </li>
  );
}

export function SavedJobs() {
  const { rows: bookmarks, today, temporary, removeSaved, restoreSaved } = useSavedJobs();
  const { byJob } = useApplications();
  const rows = bookmarks.map(row => {
    const receipt = byJob.get(row.job.id);
    return receipt ? { ...row, application: receipt.status, soon: false } : row;
  });
  const [tab, setTab] = useState<Tab>("All");
  const [sort, setSort] = useState<Sort>("closing");
  const [message, setMessage] = useState("");
  const [noticeKind, setNoticeKind] = useState<"removed" | "restored" | "info">("info");
  const [pending, setPending] = useState<SavedRow | null>(null);
  const [undoRow, setUndoRow] = useState<SavedRow | null>(null);
  const [ghost, setGhost] = useState<{ row: SavedRow; index: number } | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);

  const visible = selectSaved(rows, tab, sort);
  const warning = selectSaved(rows, "Not applied", "closing").find((row) => row.soon);
  const displayed = visible.map((row) => ({ row, leaving: false }));
  if (ghost && !visible.some((row) => row.job.id === ghost.row.job.id)) {
    displayed.splice(Math.min(ghost.index, displayed.length), 0, { row: ghost.row, leaving: true });
  }

  useEffect(() => () => { if (leaveTimer.current) clearTimeout(leaveTimer.current); }, []);
  useEffect(() => { if (undoRow) undoButton.current?.focus(); }, [undoRow]);

  function clearGhost() {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = null;
    setGhost(null);
  }

  function changeTab(next: Tab) {
    clearGhost();
    setTab(next);
  }

  function confirmRemove() {
    if (!pending) return;
    const current = rows.find((row) => row.job.id === pending.job.id && row.savedAt === pending.savedAt);
    setPending(null);
    if (!current) {
      setNoticeKind("info");
      setMessage("The bookmark has already changed.");
      heading.current?.focus();
      return;
    }
    clearGhost();
    const index = visible.findIndex((row) => row.job.id === current.job.id);
    if (index >= 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGhost({ row: current, index });
      leaveTimer.current = setTimeout(() => {
        setGhost(null);
        leaveTimer.current = null;
      }, 180);
    }
    removeSaved(current.job.id);
    setUndoRow(current);
    setNoticeKind("removed");
    setMessage(`${rowTitle(current)} removed from saved jobs.`);
  }

  function undo() {
    if (!undoRow) return;
    clearGhost();
    const restored = restoreSaved({ id: undoRow.job.id, savedAt: undoRow.savedAt });
    setNoticeKind(restored ? "restored" : "info");
    setMessage(restored ? `${rowTitle(undoRow)} is saved again.` : "This bookmark is no longer eligible for retention.");
    setUndoRow(null);
    heading.current?.focus();
  }

  return (
    <div className="space-y-5 pb-8">
      <header
  className="
    flex flex-wrap items-end justify-between gap-4
    rounded-xl border border-border
    bg-linear-to-br from-surface via-surface to-primary/5
    p-4 sm:p-6
  "
>
        <div>
          <p className="type-body-sm text-secondary-foreground">Candidate portal / Saved jobs</p>
          <h1 ref={heading} tabIndex={-1} className="rq-focus type-page-title mt-2">Saved jobs</h1>
          <p className="type-body-sm text-secondary-foreground">
            {temporary ? "Storage unavailable. Bookmarks last until reload." : "Bookmarks are saved in this browser."} Jobs, scores and applications are demo data.
          </p>
        </div>
        <Link href="/jobs" className="rq-focus inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-semibold hover:border-primary/40 hover:bg-primary/5 motion-safe:transition-colors">
          Browse more jobs <ArrowRight aria-hidden size={16} />
        </Link>
      </header>

      {warning && warning.job.status === "published" && (
        <div className={`flex flex-wrap items-center gap-3 rounded-xl border border-warning/50 bg-warning/10 px-4 py-3 text-[13px] ${motion.enter}`}>
          <span className="shrink-0 text-warning-text"><Clock aria-hidden size={19} /></span>
          <p className="min-w-0 grow basis-64 wrap-anywhere">
            <strong className="text-warning-text">{warning.job.title} at {warning.job.company} closes {warning.days === 0 ? "today" : warning.days === 1 ? "tomorrow" : `in ${warning.days} days`}.</strong>{" "}No demo application yet.
          </p>
          <Link className="rq-focus font-semibold text-primary-hover hover:underline" href={`/jobs/${warning.job.id}`}>View job →</Link>
        </div>
      )}

      <p role="status" aria-atomic="true" className="sr-only">{message}</p>

      {message && typeof document !== "undefined" && createPortal(
        <div
          key={`${noticeKind}:${message}`}
          className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 overflow-hidden rounded-xl border border-l-4 bg-surface shadow-xl sm:left-auto sm:right-6 sm:bottom-6 sm:w-[390px] ${noticeKind === "restored" ? "border-accent/40 border-l-teal-hover" : "border-primary/20 border-l-primary"} ${motion.enter}`}
        >
          <div className={`p-3.5 ${noticeKind === "restored" ? "bg-accent/5" : "bg-primary/5"}`}>
            <div className="flex items-start gap-3">
              <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-lg ${noticeKind === "restored" ? "bg-accent/20 text-teal-hover" : "bg-primary/10 text-primary"}`}>
                {noticeKind === "restored" ? <Check size={19} /> : <Info size={19} />}
              </span>
              <div className="min-w-0 flex-1 wrap-anywhere">
                <p className="text-sm font-bold leading-snug text-navy">
                  {noticeKind === "removed" ? "Removed from saved jobs" : noticeKind === "restored" ? "Job saved again" : message}
                </p>
                {noticeKind === "removed" && undoRow ? (
                  <p className="mt-1 text-xs leading-relaxed text-secondary-foreground">
                    {rowTitle(undoRow)}
                    {undoRow.job.status === "published" && ` · ${undoRow.job.company}`}
                  </p>
                ) : noticeKind === "restored" ? (
                  <p className="mt-1 text-xs leading-relaxed text-secondary-foreground">{message}</p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Dismiss saved jobs notification"
                onClick={() => { setUndoRow(null); setMessage(""); heading.current?.focus(); }}
                className="rq-focus -mr-1 -mt-1 grid size-10 shrink-0 place-items-center rounded-lg text-secondary-foreground hover:bg-surface-secondary motion-safe:transition-colors"
              >
                <X aria-hidden size={17} />
              </button>
            </div>
            {undoRow && (
              <div className="mt-2 flex justify-end">
                <button
                  ref={undoButton}
                  type="button"
                  onClick={undo}
                  className="rq-focus inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary/20 bg-surface px-3 text-xs font-semibold text-primary-hover hover:bg-primary/10 motion-safe:transition motion-safe:active:scale-[0.98]"
                >
                  <Undo2 aria-hidden size={15} /> Undo
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      {!today ? <Skeleton className="h-64" /> : (
        <div className="@container rounded-xl border border-border bg-surface">
          <div className="border-b border-border p-3 sm:px-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div role="group" aria-label="Filter saved jobs" className="grid w-full grid-cols-2 gap-1 rounded-xl bg-surface-secondary p-1 @min-[29rem]:flex @min-[29rem]:w-auto @min-[29rem]:flex-wrap">
                {tabs.map((name) => (
                  <Button key={name} size="sm" variant="ghost" aria-pressed={name === tab}
                    className="min-h-10 rounded-lg px-2 text-[13px] @min-[29rem]:px-3 text-secondary-foreground aria-pressed:bg-surface aria-pressed:text-primary-hover aria-pressed:shadow-sm motion-safe:transition-colors motion-safe:duration-fast"
                    onClick={() => changeTab(name)}>
                    {name} ({selectSaved(rows, name, sort).length})
                  </Button>
                ))}
              </div>
              <div className="flex max-w-full flex-wrap items-center gap-2 text-sm text-secondary-foreground">
                Sort by
                <Select aria-label="Sort by" className="border-border text-sm" value={sort}
                  onChange={(event) => { clearGhost(); setSort(event.target.value as Sort); }}
                  options={[{ value: "closing", label: "Closing date" }, { value: "recent", label: "Recently saved" }, { value: "match", label: "Demo match" }]} />
              </div>
            </div>
          </div>

          {displayed.length > 0 ? (
            <ul className="divide-y divide-border">
              {displayed.map(({ row, leaving }) => (
                <SavedItem key={row.job.id} row={row} leaving={leaving} remove={() => setPending(row)} />
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <div aria-hidden="true" className="mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-primary/5 text-primary"><Bookmark size={24} /></div>
              <EmptyState title={emptyTitles[tab]} action={tab === "All"
                ? <Link href="/jobs" className="rq-focus font-semibold text-primary">Find jobs</Link>
                : <Button variant="outline" onClick={() => changeTab("All")}>Show all saved jobs</Button>} />
            </div>
          )}
          <p className="flex items-center gap-2 border-t border-border px-4 py-3 text-xs text-secondary-foreground"><Clock aria-hidden size={14} className="shrink-0" />Saved jobs that close are kept here for 30 days.</p>
        </div>
      )}
      {pending && <RemoveDialog row={pending} cancel={() => setPending(null)} confirm={confirmRemove} />}
    </div>
  );
}
