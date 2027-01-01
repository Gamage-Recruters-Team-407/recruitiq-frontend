"use client";

import { useState } from "react";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { DimensionScale, DimensionScore } from "../../types";
import { formatDimensionScore } from "../../utils";
import { AiGeneratedTag } from "../common/SourceTag";
import { EvidenceLink, type EvidenceSelection } from "../evidence/EvidenceLink";

export function DimensionGrid({
  dimensions,
  onInspectEvidence,
}: {
  dimensions: DimensionScore[];
  onInspectEvidence: (selection: EvidenceSelection) => void;
}) {
  const [scale, setScale] = useState<DimensionScale>("0_100");

  if (dimensions.length === 0) {
    return null;
  }

  return (
    <section aria-label="Multi-criteria AI scorecard" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-foreground">
            Multi-Criteria AI Scorecard (6 Dimensions)
          </h2>
          <AiGeneratedTag />
        </div>

        <div
          role="group"
          aria-label="Dimension rating scale"
          className="inline-flex items-center rounded-md border border-border bg-surface p-0.5"
        >
          <Button
            size="sm"
            variant={scale === "0_100" ? "primary" : "ghost"}
            onClick={() => setScale("0_100")}
          >
            0–100
          </Button>
          <Button
            size="sm"
            variant={scale === "1_5" ? "primary" : "ghost"}
            onClick={() => setScale("1_5")}
          >
            1–5
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {dimensions.map((dim) => (
          <Card key={dim.dimension} className="flex flex-col justify-between">
            <CardHeader className="space-y-2 pb-3">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-sm font-semibold">
                  {dim.label}
                </CardTitle>
                <span className="shrink-0 text-base font-bold tabular-nums text-violet-800">
                  {formatDimensionScore(dim.score, scale)}
                </span>
              </div>

              <div
                aria-hidden
                className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className="h-full rounded-full bg-violet-600"
                  style={{
                    width: `${Math.min(100, Math.max(0, dim.score))}%`,
                  }}
                />
              </div>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
              <p className="text-sm leading-relaxed text-muted">
                {dim.explanation}
              </p>
              <div>
                <EvidenceLink
                  claim={`${dim.label}: ${dim.explanation}`}
                  refs={dim.evidence_refs}
                  onInspect={onInspectEvidence}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
