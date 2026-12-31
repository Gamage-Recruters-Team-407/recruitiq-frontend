"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarClock, FileSearch, ShieldCheck } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import { EvaluationApiError } from "@/features/evaluations/types";
import { useMockSession } from "@/features/evaluations/hooks/mock-session";
import { PreApplicationChecker } from "./PreApplicationChecker";
import { SkillGapPdfExportButton } from "./SkillGapPdfExportButton";
import { SkillGapReportView } from "./SkillGapReportView";
import { getCandidateSkillGapReport } from "../services/skill-gap-api";
import { MOCK_SKILL_GAP_JOB } from "../mocks/skill-gap";
import type { SkillGapReport } from "../types/skill-gap";

type ReportState =
  | { status: "loading" }
  | { status: "ready"; report: SkillGapReport; requestKey: string }
  | { status: "empty"; requestKey: string }
  | { status: "error"; message: string; requestKey: string };

function messageFromError(error: unknown): string {
  if (error instanceof EvaluationApiError) return error.userMessage;
  if (error instanceof Error) return error.message;
  return "Unable to load your skill-gap report. Please try again.";
}

function getJobTitle(report: SkillGapReport): string {
  return report.jobId === MOCK_SKILL_GAP_JOB.id
    ? MOCK_SKILL_GAP_JOB.title
    : `Job ${report.jobId}`;
}

function ReportLoadingState() {
  return (
    <div aria-label="Loading skill-gap report" className="space-y-4" role="status">
      <Skeleton className="h-32 w-full rounded-card" />
      <div className="grid gap-3 md:grid-cols-2">
        <Skeleton className="h-72 rounded-card" />
        <Skeleton className="h-72 rounded-card" />
      </div>
    </div>
  );
}

export function CandidateSkillGapDashboard() {
  const { user } = useMockSession();
  const [reportState, setReportState] = useState<ReportState>({
    status: "loading",
  });
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${user.userId}:${user.tenantId}:${reloadKey}`;

  useEffect(() => {
    const controller = new AbortController();
    getCandidateSkillGapReport(user, controller.signal)
      .then((report) => {
        if (controller.signal.aborted) return;
        setReportState(
          report
            ? { status: "ready", report, requestKey }
            : { status: "empty", requestKey },
        );
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setReportState({
          status: "error",
          message: messageFromError(error),
          requestKey,
        });
      });

    return () => controller.abort();
  }, [requestKey, user]);

  const currentState =
    reportState.status === "loading" || reportState.requestKey === requestKey
      ? reportState
      : { status: "loading" as const };

  const report =
    currentState.status === "ready" ? currentState.report : null;

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="type-caption text-muted">Candidate portal / My skills</p>
            <h1 className="type-h2 mt-1 text-midnight-navy">
              Skill gap overview
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-secondary-foreground">
              Understand how your demonstrated skills compare with a role’s
              requirements, and explore private checks before applying.
            </p>
          </div>
          {report && (
            <div className="flex flex-wrap items-center gap-2">
              <SkillGapPdfExportButton actor={user} reportId={report.reportId} />
              <Link
                className="rq-focus inline-flex min-h-control-md items-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-semibold text-foreground hover:bg-surface-secondary"
                href={`/candidate/skill-gap/${encodeURIComponent(report.reportId)}`}
              >
                Open full report
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          )}
        </header>

        <PreApplicationChecker actor={user} />

        {currentState.status === "loading" && <ReportLoadingState />}

        {currentState.status === "error" && (
          <ErrorState
            action={
              <Button onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </Button>
            }
            description={currentState.message}
            title="Your report couldn’t be loaded"
          />
        )}

        {currentState.status === "empty" && (
          <EmptyState
            className="border border-border"
            description="When a report is shared with you, your readiness summary and skill comparisons will appear here."
            title="No skill-gap report available yet"
          />
        )}

        {report && (
          <>
            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <FileSearch aria-hidden="true" className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="type-h4 truncate text-foreground">
                        {getJobTitle(report)}
                      </h2>
                      <Badge variant="information">Skill-gap report</Badge>
                    </div>
                    <p className="mt-1 text-sm text-secondary-foreground">
                      Requirement version {report.requirementVersion}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock aria-hidden="true" className="size-4" />
                    Updated{" "}
                    {new Date(report.createdAt).toLocaleDateString("en-GB")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck aria-hidden="true" className="size-4 text-success-text" />
                    Shared with you
                  </span>
                </div>
              </CardContent>
            </Card>

            <Alert variant="information">
              Your report is private to your candidate account. It contains no
              recruiter notes, candidate rankings, or scoring formulas.
            </Alert>

            <SkillGapReportView audience="candidate" report={report} />
          </>
        )}
      </div>
    </main>
  );
}
