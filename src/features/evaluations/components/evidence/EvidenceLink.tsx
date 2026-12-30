"use client";

import { FileSearch } from "lucide-react";
import type { EvidenceRef } from "../../types";

export interface EvidenceSelection {
  claim: string;
  refs: EvidenceRef[];
}

export function EvidenceLink({
  claim,
  refs,
  onInspect,
}: {
  claim: string;
  refs: EvidenceRef[];
  onInspect: (selection: EvidenceSelection) => void;
}) {
  const count = refs.length;
  return (
    <button
      type="button"
      onClick={() => onInspect({ claim, refs })}
      className="rq-focus inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-medium text-primary hover:bg-surface-secondary"
    >
      <FileSearch aria-hidden className="h-3.5 w-3.5" />
      <span>
        {count === 0
          ? "No evidence"
          : count === 1
            ? "1 evidence"
            : `${count} evidence`}
      </span>
    </button>
  );
}
