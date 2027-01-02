// Small pieces shared by the My CVs page.
"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import type { CvDocument, CvParsingStatus } from "../../types/cv";
import { AlertIcon, CheckIcon, LockIcon, SparkIcon, XIcon } from "../CvIcons";
import styles from "./MyCvs.module.css";

const STATUS: Record<CvParsingStatus, { label: string; tone: string; icon: ReactNode }> = {
  QUEUED: { label: "In queue", tone: "bg-[#8B5CF6]/10 text-[#7C3AED]", icon: <SparkIcon width={12} height={12} /> },
  PROCESSING: { label: "AI reading…", tone: "bg-[#8B5CF6]/10 text-[#7C3AED]", icon: <SparkIcon width={12} height={12} /> },
  PENDING_REVIEW: { label: "Parsed — Pending Review", tone: "bg-warning/15 text-warning-text", icon: <AlertIcon width={12} height={12} /> },
  PARTIAL: { label: "Partial Extraction", tone: "bg-error/10 text-error-text", icon: <XIcon width={12} height={12} /> },
  VERIFIED: { label: "Verified", tone: "bg-[#14B8A6]/15 text-[#0F766E]", icon: <CheckIcon width={12} height={12} /> },
  FAILED: { label: "Couldn't read", tone: "bg-error/10 text-error-text", icon: <XIcon width={12} height={12} /> },
};

export function StatusChip({ status, short }: { status: CvParsingStatus; short?: boolean }) {
  const s = STATUS[status];
  const label = short && status === "PENDING_REVIEW" ? "Pending review" : s.label;
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", s.tone)}>
      {status === "QUEUED" || status === "PROCESSING" ? <span className={styles.liveDot} aria-hidden /> : s.icon}
      {label}
    </span>
  );
}

export function UsageChip({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-surface-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
      <LockIcon width={11} height={11} />
      Used in {count} application{count === 1 ? "" : "s"}
    </span>
  );
}

export function GreyChip({ children }: { children: ReactNode }) {
  return <span className="inline-flex rounded-full bg-surface-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">{children}</span>;
}

export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function formatLabel(cv: CvDocument) {
  if (cv.fileType === "DOCX") return "Word document (DOCX)";
  return cv.ocrUsed ? "PDF (scanned, read with OCR)" : "PDF (digital text)";
}

/** Simple dialog used for rename and delete. */
export function Dialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLElement>("input, button")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className={cn(styles.backdrop, "fixed inset-0 z-50 flex items-center justify-center p-4")} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="cv-dialog-title" className={cn(styles.dialog, "w-full max-w-md rounded-card bg-surface p-6 shadow-2xl")}>
        <h2 id="cv-dialog-title" className="text-lg font-semibold text-foreground">
          {title}
        </h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

/** Small coloured file tile: blue for PDF, violet for Word. */
export function FileTile({ type, dim }: { type: string; dim?: boolean }) {
  const docx = type === "DOCX";
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex h-12 w-10 shrink-0 items-end justify-center rounded-md pb-1.5 text-[10px] font-bold text-white shadow-sm",
        docx ? "bg-[#8B5CF6]" : "bg-[#2563EB]",
        dim && "opacity-50 grayscale",
      )}
    >
      <span className="absolute right-0 top-0 size-3 rounded-bl-md bg-white/40" />
      <span className="absolute left-2 right-2 top-3 h-0.5 rounded bg-white/60" />
      <span className="absolute left-2 right-3.5 top-[18px] h-0.5 rounded bg-white/45" />
      {docx ? "DOCX" : "PDF"}
    </span>
  );
}