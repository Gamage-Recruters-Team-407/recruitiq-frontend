"use client";

import { FileText, TriangleAlert } from "lucide-react";
import { Alert, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { CandidateEvaluation } from "../../types";
import { AiGeneratedTag } from "../common/SourceTag";

export function ExecutiveSummary({
  evaluation,
}: {
  evaluation: CandidateEvaluation;
}) {
  if (evaluation.status === "FALLBACK_COMPLETED" || !evaluation.executive_summary) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <CardTitle>Executive Fit Summary</CardTitle>
          <AiGeneratedTag label="Fallback mode" />
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <Alert variant="warning">
            <div className="flex items-start gap-2">
              <TriangleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                AI narrative generation was unavailable after retry (§12.7).
                The quantitative semantic match score (
                <strong>
                  {evaluation.composite_compatibility_score.toFixed(1)}%
                </strong>
                ) and authorized CV preview are preserved below for manual
                review.
              </p>
            </div>
          </Alert>

          {evaluation.fallback_cv_preview && (
            <div className="rounded-lg border border-border bg-surface-secondary/50 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                <FileText aria-hidden className="h-3.5 w-3.5" />
                <span>Sanitized CV Preview ({evaluation.cv_snapshot_id})</span>
              </div>
              <p className="text-sm leading-relaxed text-foreground">
                {evaluation.fallback_cv_preview}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-violet-200/80">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
        <CardTitle>Executive Fit Summary</CardTitle>
        <AiGeneratedTag />
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm leading-relaxed text-foreground">
          {evaluation.executive_summary}
        </p>
      </CardContent>
    </Card>
  );
}
