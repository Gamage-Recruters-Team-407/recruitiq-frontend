"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import { EvaluationApiError } from "@/features/evaluations/types";
import { useMockSession } from "@/features/evaluations/hooks/mock-session";
import { getSkillGapReport } from "../services/skill-gap-api";
import type { SkillGapReport } from "../types/skill-gap";
import { SkillGapPdfExportButton } from "./SkillGapPdfExportButton";
import { SkillGapReportView } from "./SkillGapReportView";

type DetailState =
  | { status: "loading" }
  | { status: "ready"; report: SkillGapReport; requestKey: string }
  | { status: "empty"; requestKey: string }
  | { status: "error"; message: string; requestKey: string };

function getErrorMessage(error: unknown): string {
  if (error instanceof EvaluationApiError) return error.userMessage;
  if (error instanceof Error) return error.message;
  return "Unable to load this report. Please try again.";
}

export function CandidateSkillGapReportPage({
  reportId,
}: {
  reportId: string;
}) {
  const { user } = useMockSession();
  const [state, setState] = useState<DetailState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${reportId}:${user.userId}:${user.tenantId}:${reloadKey}`;

  useEffect(() => {
    const controller = new AbortController();
    getSkillGapReport(reportId, user, controller.signal)
      .then((report) => {
        if (controller.signal.aborted) return;
        setState(
          report
            ? { status: "ready", report, requestKey }
            : { status: "empty", requestKey },
        );
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          message: getErrorMessage(error),
          requestKey,
        });
      });
    return () => controller.abort();
  }, [reportId, requestKey, user]);

  const currentState =
    state.status === "loading" || state.requestKey === requestKey
      ? state
      : { status: "loading" as const };

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          className="rq-focus inline-flex min-h-control-sm items-center gap-2 rounded-md text-sm font-medium text-secondary-foreground hover:text-foreground"
          href="/candidate/skill-gap"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to skill gap
        </Link>

        {currentState.status === "loading" && (
          <div aria-label="Loading report" className="space-y-4" role="status">
            <Skeleton className="h-28 rounded-card" />
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-64 rounded-card" />
              <Skeleton className="h-64 rounded-card" />
            </div>
          </div>
        )}

        {currentState.status === "empty" && (
          <EmptyState
            className="border border-border"
            description="This report is not available to your candidate account."
            title="Report not found"
          />
        )}

        {currentState.status === "error" && (
          <ErrorState
            action={
              <Button
                onClick={() => {
                  setState({ status: "loading" });
                  setReloadKey((key) => key + 1);
                }}
              >
                Try again
              </Button>
            }
            description={currentState.message}
            title="Your report couldn’t be loaded"
          />
        )}

        {currentState.status === "ready" && (
          <>
            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="type-caption text-muted">Candidate report</p>
                  <h1 className="type-h2 mt-1 text-midnight-navy">
                    Your skill-gap report
                  </h1>
                  <p className="mt-2 text-sm text-secondary-foreground">
                    Report {currentState.report.reportId} · Requirement version{" "}
                    {currentState.report.requirementVersion}
                  </p>
                </div>
                <SkillGapPdfExportButton
                  actor={user}
                  reportId={currentState.report.reportId}
                />
              </CardContent>
            </Card>
            <Alert variant="information">
              This view is private to your candidate account. Recruiter notes,
              rankings, and scoring formulas are not shown here.
            </Alert>
            <SkillGapReportView audience="candidate" report={currentState.report} />
          </>
        )}
      </div>
    </main>
  );
}
