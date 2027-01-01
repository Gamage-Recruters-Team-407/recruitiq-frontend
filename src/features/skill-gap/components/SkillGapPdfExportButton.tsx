"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui";
import type { RequestActor } from "@/features/evaluations/services/mock-store";
import { getEvaluationApiMode } from "@/features/evaluations/services/config";
import { downloadSkillGapReport } from "../services/skill-gap-api";

export function SkillGapPdfExportButton({
  reportId,
  actor,
}: {
  reportId: string;
  actor: RequestActor;
}) {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const liveApiEnabled = getEvaluationApiMode() === "live";

  async function handleDownload() {
    setLoading(true);
    setErrorMessage(null);
    try {
      const pdf = await downloadSkillGapReport(reportId, actor);
      const url = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      link.href = url;
      link.download = `skill-gap-report-${reportId}.pdf`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "The PDF could not be downloaded. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid justify-items-start gap-1">
      <Button
        aria-describedby={
          liveApiEnabled ? undefined : "skill-gap-pdf-export-help"
        }
        disabled={!liveApiEnabled}
        leftIcon={<Download aria-hidden="true" />}
        loading={loading}
        onClick={handleDownload}
        variant="outline"
      >
        Download PDF
      </Button>
      {!liveApiEnabled && (
        <p className="text-xs text-muted" id="skill-gap-pdf-export-help">
          PDF export is available when the live API is enabled.
        </p>
      )}
      {errorMessage && (
        <p className="text-xs text-error-text" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
