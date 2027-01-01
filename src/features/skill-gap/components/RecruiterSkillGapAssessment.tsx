"use client";

import { useState, type FormEvent } from "react";
import {
  ClipboardCheck,
  FileSearch,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  ErrorState,
  Input,
  Skeleton,
} from "@/components/ui";
import { EvaluationApiError } from "@/features/evaluations/types";
import { useMockSession } from "@/features/evaluations/hooks/mock-session";
import { getApplicationSkillGapReport } from "../services/skill-gap-api";
import { MOCK_SKILL_GAP_REPORT } from "../mocks/skill-gap";
import type { SkillGapReport } from "../types/skill-gap";
import { SkillGapPdfExportButton } from "./SkillGapPdfExportButton";
import { SkillGapReportView } from "./SkillGapReportView";

type AssessmentState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; report: SkillGapReport }
  | { status: "empty" }
  | { status: "error"; message: string };

function getErrorMessage(error: unknown): string {
  if (error instanceof EvaluationApiError) return error.userMessage;
  if (error instanceof Error) return error.message;
  return "Unable to load this skill-gap assessment.";
}

export function RecruiterSkillGapAssessment() {
  const { user } = useMockSession();
  const [applicationId, setApplicationId] = useState(
    MOCK_SKILL_GAP_REPORT.applicationId ?? "",
  );
  const [state, setState] = useState<AssessmentState>({
    status: "idle",
  });

  async function loadAssessment(id: string) {
    setState({ status: "loading" });
    try {
      const report = await getApplicationSkillGapReport(id.trim(), user);
      setState(report ? { status: "ready", report } : { status: "empty" });
    } catch (error: unknown) {
      setState({ status: "error", message: getErrorMessage(error) });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!applicationId.trim()) {
      setState({
        status: "error",
        message: "Enter an application ID to open its skill-gap assessment.",
      });
      return;
    }
    void loadAssessment(applicationId);
  }

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header>
          <p className="type-caption text-muted">Recruiter workspace / Assessment</p>
          <h1 className="type-h2 mt-1 text-midnight-navy">
            Skill-gap assessment
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-secondary-foreground">
            Review required and demonstrated skills using the job’s versioned
            requirements and available evidence.
          </p>
        </header>

        <Card>
          <CardContent className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="flex items-start gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <ClipboardCheck aria-hidden="true" className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-foreground">
                  Open an application assessment
                </h2>
                <p className="mt-1 text-sm text-secondary-foreground">
                  Access is checked against company and assignment scope by the API.
                </p>
              </div>
            </div>
            <form
              aria-label="Find a skill-gap assessment"
              className="grid gap-3 sm:grid-cols-[minmax(14rem,1fr)_auto] sm:items-end"
              onSubmit={handleSubmit}
            >
              <Input
                autoComplete="off"
                id="skill-gap-application-id"
                label="Application ID"
                maxLength={128}
                onChange={(event) => setApplicationId(event.target.value)}
                placeholder="Enter an application ID"
                value={applicationId}
              />
              <Button
                leftIcon={<FileSearch aria-hidden="true" />}
                loading={state.status === "loading"}
                type="submit"
              >
                View assessment
              </Button>
            </form>
          </CardContent>
        </Card>

        {state.status === "idle" && (
          <EmptyState
            className="border border-border"
            description="Choose an application to preview its requirement coverage and skill gaps."
            title="Select an application"
          />
        )}

        {state.status === "loading" && (
          <div aria-label="Loading assessment" className="space-y-4" role="status">
            <Skeleton className="h-28 rounded-card" />
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-64 rounded-card" />
              <Skeleton className="h-64 rounded-card" />
            </div>
          </div>
        )}

        {state.status === "empty" && (
          <EmptyState
            className="border border-border"
            description="There is no skill-gap report for this application, or it is outside your authorized scope."
            title="No assessment available"
          />
        )}

        {state.status === "error" && (
          <ErrorState
            action={
              <Button
                leftIcon={<RefreshCw aria-hidden="true" />}
                onClick={() => void loadAssessment(applicationId)}
              >
                Retry
              </Button>
            }
            description={state.message}
            title="Assessment could not be loaded"
          />
        )}

        {state.status === "ready" && (
          <>
            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="type-h4 text-foreground">
                      Skill-gap report preview
                    </h2>
                    <Badge variant="information">
                      Requirement v{state.report.requirementVersion}
                    </Badge>
                    {state.report.isOutdated && (
                      <Badge variant="warning">Outdated</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-secondary-foreground">
                    Report {state.report.reportId} ·{" "}
                    {new Date(state.report.createdAt).toLocaleDateString("en-GB")}
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-secondary-foreground">
                  <ShieldCheck
                    aria-hidden="true"
                    className="size-4 text-success-text"
                  />
                  Tenant and assignment checks enforced by the server
                </span>
                <SkillGapPdfExportButton
                  actor={user}
                  reportId={state.report.reportId}
                />
              </CardContent>
            </Card>

            <Alert variant="information">
              This assessment is advisory. “Not evidenced in CV” is uncertainty,
              not confirmation that a skill is absent.
            </Alert>

            <SkillGapReportView audience="recruiter" report={state.report} />
          </>
        )}
      </div>
    </main>
  );
}
