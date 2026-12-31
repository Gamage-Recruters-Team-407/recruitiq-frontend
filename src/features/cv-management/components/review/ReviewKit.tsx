// Small building blocks shared by the review sections.
"use client";

import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import type { ParsedProfile, SourceRef } from "../../types/cvReview";
import type { ReviewIssue } from "../../utils/reviewIssues";
import { AlertIcon, CheckIcon, PinIcon } from "../CvIcons";

export const inputClass =
  "rq-focus w-full rounded-lg border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-secondary-foreground/70 disabled:opacity-60";

export function isLow(confidence: number | null | undefined, threshold: number) {
  return confidence !== null && confidence !== undefined && confidence < threshold;
}

export function ConfidenceTag({ confidence, threshold, checked }: { confidence: number | null | undefined; threshold: number; checked?: boolean }) {
  if (confidence === null || confidence === undefined) return null;
  const low = confidence < threshold;
  if (low && checked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success-text">
        <CheckIcon width={11} height={11} /> Checked by you
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
        low ? "bg-warning/15 text-warning-text" : "bg-[#14B8A6]/10 text-[#0F766E]",
      )}
      title={`AI confidence ${Math.round(confidence * 100)}%`}
    >
      {low ? <AlertIcon width={11} height={11} /> : <CheckIcon width={11} height={11} />}
      {low ? `AI not sure · ${Math.round(confidence * 100)}%` : `${Math.round(confidence * 100)}%`}
    </span>
  );
}

export function SourceButton({ source, onOpen }: { source?: SourceRef | null; onOpen?: (page: number) => void }) {
  if (!source) return null;
  return (
    <button
      type="button"
      onClick={() => onOpen?.(source.page)}
      className="rq-focus inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-secondary-foreground hover:bg-surface-secondary hover:text-primary"
      title="Show this page of your CV"
    >
      <PinIcon width={11} height={11} />
      Page {source.page} · {source.section}
    </button>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: "text" | "email" | "tel" | "month" | "number";
  required?: boolean;
  warn?: boolean;
  error?: boolean;
  placeholder?: string;
  disabled?: boolean;
  aside?: ReactNode;
}

export function Field({ id, label, value, onChange, type = "text", required, warn, error, placeholder, disabled, aside }: FieldProps) {
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-secondary-foreground">
          {label}
          {required && <span className="text-error-text"> *</span>}
        </label>
        {aside}
      </div>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error || undefined}
        className={cn(
          inputClass,
          error ? "border-error bg-error/5" : warn ? "border-[#F59E0B] bg-[#FFFBEB]" : "border-muted",
        )}
      />
    </div>
  );
}

/** Yellow note shown on a field or entry the AI wasn't sure about. */
export function CheckNote({ children, onLooksRight, tone = "warning" }: { children: ReactNode; onLooksRight?: () => void; tone?: "warning" | "error" }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-xs",
        tone === "error" ? "bg-error/10 text-error-text" : "bg-warning/15 text-warning-text",
      )}
    >
      <AlertIcon width={14} height={14} className="shrink-0" />
      <span className="min-w-0 flex-1">{children}</span>
      {onLooksRight && (
        <button
          type="button"
          onClick={onLooksRight}
          className="rq-focus inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-semibold text-foreground shadow-sm hover:bg-surface-secondary"
        >
          <CheckIcon width={12} height={12} /> Looks right
        </button>
      )}
    </div>
  );
}

interface SectionCardProps {
  id: string;
  icon: ReactNode;
  iconTone: string;
  title: string;
  subtitle?: string;
  issueCount: number;
  action?: ReactNode;
  children: ReactNode;
}

export function SectionCard({ id, icon, iconTone, title, subtitle, issueCount, action, children }: SectionCardProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", iconTone)}>{icon}</span>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-base font-semibold text-foreground">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-secondary-foreground">{subtitle}</p>}
        </div>
        {issueCount > 0 ? (
          <span className="rounded-full bg-warning/15 px-2.5 py-1 text-xs font-semibold text-warning-text">
            {issueCount} to check
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success-text">
            <CheckIcon width={12} height={12} /> Looks good
          </span>
        )}
        {action}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rq-focus inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-secondary"
    >
      {children}
    </button>
  );
}

export function EmptyHint({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-secondary-foreground">{children}</p>;
}

export interface SectionProps {
  profile: ParsedProfile;
  update: (fn: (p: ParsedProfile) => ParsedProfile, touchedKeys?: string[]) => void;
  markReviewed: (key: string) => void;
  reviewed: Set<string>;
  issues: ReviewIssue[]; // only this section's issues
  threshold: number;
  onOpenPage: (page: number) => void;
  disabled?: boolean;
}

export const issueFor = (issues: ReviewIssue[], key: string) => issues.find((i) => i.key === key);