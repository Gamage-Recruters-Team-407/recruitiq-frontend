"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import type { CvDocument } from "../../types/cv";
import { ArchiveIcon, DotsIcon, DownloadIcon, HistoryIcon, LoaderIcon, LockIcon, PencilIcon, RestoreIcon, SparkIcon, StarIcon, TrashIcon } from "../CvIcons";
import { CvPreviewPanel } from "../review/CvPreviewPanel";
import { FileTile, StatusChip, formatDateTime, formatLabel } from "./CvListKit";
import s from "./MyCvs.module.css";

export type CvAction = "rename" | "download" | "review" | "primary" | "archive" | "restore" | "delete" | "history";

interface CvDetailPanelProps {
  cv: CvDocument;
  busy: CvAction | null;
  onAction: (action: CvAction) => void;
}

const btn =
  "rq-focus inline-flex min-h-control-md items-center gap-2 rounded-md border border-muted bg-surface px-3.5 text-sm font-semibold text-foreground enabled:hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60";

function reviewLabel(cv: CvDocument) {
  switch (cv.parsingStatus) {
    case "PENDING_REVIEW":
    case "PARTIAL":
      return "Review parsed data";
    case "VERIFIED":
      return "View parsed data";
    case "FAILED":
      return "Fill in by hand";
    default:
      return "AI is reading…";
  }
}

function MoreMenu({ cv, onAction }: { cv: CvDocument; onAction: (a: CvAction) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const archived = cv.status === "ARCHIVED";

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const item = (action: CvAction, label: string, icon: React.ReactNode, disabled = false) => (
    <li>
      <button
        type="button"
        role="menuitem"
        disabled={disabled}
        onClick={() => {
          setOpen(false);
          onAction(action);
        }}
        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-foreground enabled:hover:bg-surface-secondary disabled:opacity-50"
      >
        {icon}
        {label}
      </button>
    </li>
  );

  return (
    <div ref={ref} className="relative">
      <button type="button" className={btn} aria-label="More actions" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <DotsIcon width={16} height={16} />
      </button>
      {open && (
        <ul role="menu" className={cn(s.dialog, "absolute right-0 z-20 mt-1 w-52 origin-top-right overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-lg")}>
          {!archived && item("primary", cv.isPrimary ? "Already your primary CV" : "Set as primary", <StarIcon width={15} height={15} />, cv.isPrimary)}
          {item("history", "Version history", <HistoryIcon width={15} height={15} />)}
          {archived ? item("restore", "Restore version", <RestoreIcon width={15} height={15} />) : item("archive", "Archive version", <ArchiveIcon width={15} height={15} />)}
        </ul>
      )}
    </div>
  );
}

export function CvDetailPanel({ cv, busy, onAction }: CvDetailPanelProps) {
  const used = cv.usedInApplications ?? 0;
  const archived = cv.status === "ARCHIVED";
  const reading = cv.parsingStatus === "QUEUED" || cv.parsingStatus === "PROCESSING";
  const spin = (a: CvAction) => busy === a && <LoaderIcon width={15} height={15} className="motion-safe:animate-spin" />;

  return (
    <section key={cv.id} aria-labelledby="cv-detail-title" className={cn(s.swap, "overflow-hidden rounded-card border border-border bg-surface shadow-card")}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-5">
        <div className="flex min-w-0 items-center gap-3">
          <FileTile type={cv.fileType} dim={archived} />
          <div className="min-w-0">
            <h2 id="cv-detail-title" className="truncate text-lg font-semibold text-foreground">
              {cv.versionName}
            </h2>
            <p className="text-xs text-secondary-foreground">{archived ? "Archived · not counted in your 5 versions" : cv.originalFileName}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btn} onClick={() => onAction("rename")} disabled={!!busy}>
            <PencilIcon width={15} height={15} /> Rename
          </button>
          <button type="button" className={btn} onClick={() => onAction("download")} disabled={!!busy}>
            {spin("download") || <DownloadIcon width={15} height={15} />} Download
          </button>
          <button
            type="button"
            onClick={() => onAction("review")}
            disabled={reading || !!busy}
            className="rq-focus inline-flex min-h-control-md items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-inverse enabled:hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {reading ? <LoaderIcon width={15} height={15} className="motion-safe:animate-spin" /> : <SparkIcon width={15} height={15} />}
            {reviewLabel(cv)}
          </button>
          <MoreMenu cv={cv} onAction={onAction} />
        </div>
      </header>

      <div className="grid gap-5 p-5 xl:grid-cols-[minmax(0,1fr)_240px]">
        <div className="rounded-2xl bg-surface-secondary p-4 sm:p-5">
          <div className={cn(s.paper, "relative h-[520px] overflow-hidden rounded-xl bg-white", archived && "opacity-70")}>
            <CvPreviewPanel key={cv.id} cvId={cv.id} fileName={cv.originalFileName} fileType={cv.fileType} page={1} bare />
            {reading && <span className={s.scanLine} aria-hidden />}
          </div>
        </div>

        <aside className="space-y-4">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-foreground">Details</h3>
            <dl className="space-y-2.5 rounded-xl border border-border bg-surface-secondary/50 p-3.5 text-sm">
              {[
                ["Status", <StatusChip key="s" status={cv.parsingStatus} short />],
                [
                  "Confidence",
                  cv.confidence !== null ? (
                    <span key="c" className="flex items-center gap-2">
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-secondary">
                        <span
                          className={cn(s.bar, "block h-full rounded-full", cv.confidence >= 0.7 ? "bg-[#14B8A6]" : "bg-[#F59E0B]")}
                          style={{ width: `${Math.round(cv.confidence * 100)}%` }}
                        />
                      </span>
                      <span className="tabular-nums">{Math.round(cv.confidence * 100)}%</span>
                    </span>
                  ) : (
                    "—"
                  ),
                ],
                ["Format", formatLabel(cv)],
                ["Uploaded", formatDateTime(cv.createdAt)],
                [
                  "Primary",
                  cv.isPrimary ? (
                    <span key="p" className="inline-flex items-center gap-1 text-primary">
                      <StarIcon width={13} height={13} /> Yes
                    </span>
                  ) : (
                    "No"
                  ),
                ],
                ["Applications", used ? String(used) : "None yet"],
              ].map(([label, value]) => (
                <div key={label as string} className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2">
                  <dt className="text-secondary-foreground">{label}</dt>
                  <dd className="font-medium text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {used > 0 && (
            <div className="flex gap-2 rounded-xl border border-[#8B5CF6]/20 bg-[#8B5CF6]/5 p-3 text-xs text-secondary-foreground">
              <LockIcon width={14} height={14} className="mt-0.5 shrink-0 text-[#7C3AED]" />
              <p>
                This version is attached to {used === 1 ? "an active application" : `${used} applications`}, so it can&apos;t be deleted. Your application
                keeps its own locked copy.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => onAction("delete")}
            disabled={used > 0 || !!busy}
            className="rq-focus inline-flex w-full min-h-control-md items-center justify-center gap-2 rounded-md border border-error/40 text-sm font-semibold text-error-text enabled:hover:bg-error/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {spin("delete") || <TrashIcon width={15} height={15} />} Delete version
          </button>
          <button type="button" onClick={() => onAction(archived ? "restore" : "archive")} disabled={!!busy} className={`${btn} w-full justify-center`}>
            {spin(archived ? "restore" : "archive") || (archived ? <RestoreIcon width={15} height={15} /> : <ArchiveIcon width={15} height={15} />)}
            {archived ? "Restore version" : "Archive version"}
          </button>
        </aside>
      </div>
    </section>
  );
}