"use client";

import Link from "next/link";
import { cn } from "@/utils/cn";
import type { CvDocument } from "../../types/cv";
import { InfoIcon, LoaderIcon, StarIcon } from "../CvIcons";
import { FileTile, GreyChip, StatusChip, UsageChip, formatDate, formatSize } from "./CvListKit";
import s from "./MyCvs.module.css";

interface CvVersionListProps {
  items: CvDocument[];
  archived: CvDocument[];
  limit: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRestore: (id: string) => void;
  busyId: string | null;
}

export function CvVersionList({ items, archived, limit, selectedId, onSelect, onRestore, busyId }: CvVersionListProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Versions</h2>
        <span className="flex items-center gap-2 text-xs text-secondary-foreground">
          <span className="flex gap-1" aria-hidden>
            {Array.from({ length: limit }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 w-4 rounded-full motion-safe:transition-colors",
                  i < items.length ? (items.length >= limit ? "bg-[#F59E0B]" : "bg-primary") : "bg-border",
                )}
              />
            ))}
          </span>
          {items.length} of {limit} used
        </span>
      </div>

      <ul className="space-y-3" aria-label="Your CV versions">
        {items.map((cv, i) => {
          const selected = cv.id === selectedId;
          return (
            <li key={cv.id} className={s.enter} style={{ animationDelay: `${i * 50}ms` }}>
              <button
                type="button"
                onClick={() => onSelect(cv.id)}
                aria-current={selected || undefined}
                className={cn(
                  s.card,
                  "rq-focus flex w-full gap-3 rounded-card border bg-surface p-4 text-left shadow-card",
                  selected ? s.selected : "border-border hover:border-primary/40",
                )}
              >
                <FileTile type={cv.fileType} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 truncate font-semibold text-foreground">{cv.versionName}</p>
                    {cv.isPrimary && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                        <StarIcon width={11} height={11} /> Primary
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-secondary-foreground">
                    {cv.originalFileName} · {formatSize(cv.fileSize)} · {formatDate(cv.createdAt)}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <StatusChip status={cv.parsingStatus} />
                    <UsageChip count={cv.usedInApplications ?? 0} />
                    {cv.ocrUsed && <GreyChip>OCR used</GreyChip>}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {archived.length > 0 && (
        <div className="pt-2">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-secondary-foreground">Archived</h3>
          <ul className="space-y-2">
            {archived.map((cv) => (
              <li
                key={cv.id}
                className={cn(
                  s.enter,
                  "flex items-center gap-3 rounded-card border border-dashed bg-surface/70 p-3",
                  cv.id === selectedId ? "border-primary" : "border-border",
                )}
              >
                <FileTile type={cv.fileType} dim />
                <button type="button" onClick={() => onSelect(cv.id)} className="rq-focus min-w-0 flex-1 text-left">
                  <p className="truncate text-sm font-semibold text-foreground">{cv.versionName}</p>
                  <p className="truncate text-xs text-secondary-foreground">
                    {cv.originalFileName} · {formatDate(cv.createdAt)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onRestore(cv.id)}
                  disabled={busyId === cv.id || items.length >= limit}
                  title={items.length >= limit ? `You already have ${limit} active CVs` : undefined}
                  className="rq-focus inline-flex items-center gap-1.5 rounded-md border border-muted bg-surface px-3 py-1.5 text-xs font-semibold text-foreground enabled:hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busyId === cv.id && <LoaderIcon width={12} height={12} className="motion-safe:animate-spin" />}
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex gap-2.5 rounded-card border border-primary/20 bg-primary/5 p-4 text-sm text-foreground">
        <InfoIcon width={16} height={16} className="mt-0.5 shrink-0 text-primary" />
        <p>
          Your Primary CV is selected by default when you apply. You can pick any other active version on the application form.{" "}
          {selectedId && (
            <Link href={`/candidate/cv-management/history?id=${selectedId}`} className="font-semibold text-primary underline underline-offset-2">
              View version history
            </Link>
          )}
        </p>
      </div>
    </div>
  );
}