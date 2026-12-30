"use client";

import { useEffect } from "react";
import { FileSearch, FileText, X } from "lucide-react";
import { Badge, Button, EmptyState } from "@/components/ui";
import type { EvidenceMatchType } from "../../types";
import type { EvidenceSelection } from "./EvidenceLink";

const MATCH_TYPE_LABELS: Record<
  EvidenceMatchType,
  { label: string; variant: "success" | "information" | "neutral" }
> = {
  EXACT: { label: "Exact match", variant: "success" },
  SEMANTIC: { label: "Semantic match", variant: "information" },
  INFERRED: { label: "Inferred", variant: "neutral" },
};

/**
 * Accessible right-side slide-over drawer displaying verbatim CV evidence for any AI claim (BR-011).
 * Never fabricates a citation when evidence is unavailable.
 */
export function EvidenceDrawer({
  selection,
  onClose,
}: {
  selection: EvidenceSelection | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!selection) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selection, onClose]);

  if (!selection) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="evidence-drawer-title"
        className="flex h-full w-full max-w-[480px] flex-col bg-surface shadow-xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <FileSearch aria-hidden className="h-5 w-5 text-primary" />
            <h2
              id="evidence-drawer-title"
              className="text-base font-semibold text-foreground"
            >
              Supporting CV Evidence
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Close evidence drawer"
            onClick={onClose}
          >
            <X aria-hidden className="h-4 w-4" />
          </Button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="rounded-lg border border-violet-200 bg-violet-50/50 p-3.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-violet-800">
              AI Claim Being Verified
            </p>
            <p className="mt-1 text-sm text-foreground">{selection.claim}</p>
          </div>

          {selection.refs.length === 0 ? (
            <EmptyState
              title="No supporting evidence available"
              description="No verbatim CV snippet was linked to this statement in the immutable CV snapshot. Verify this point directly with the candidate rather than treating it as confirmed."
            />
          ) : (
            <ul className="space-y-4">
              {selection.refs.map((ref) => {
                const matchMeta = MATCH_TYPE_LABELS[ref.match_type];
                return (
                  <li
                    key={ref.evidence_id}
                    className="space-y-2.5 rounded-lg border border-border bg-surface-secondary/40 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <FileText aria-hidden className="h-3.5 w-3.5 text-primary" />
                        {ref.cv_section}
                      </span>
                      <Badge variant={matchMeta.variant}>
                        {matchMeta.label}
                      </Badge>
                    </div>

                    <p className="text-xs text-muted">{ref.source_label}</p>

                    <blockquote className="rounded-md border-l-4 border-primary bg-surface p-3 text-sm italic leading-relaxed text-foreground">
                      “{ref.verbatim_snippet}”
                    </blockquote>

                    {ref.job_criterion && (
                      <p className="text-xs text-muted">
                        <strong className="text-foreground">
                          Job criterion:
                        </strong>{" "}
                        {ref.job_criterion}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <footer className="border-t border-border px-5 py-3 text-right">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </footer>
      </aside>
    </div>
  );
}
