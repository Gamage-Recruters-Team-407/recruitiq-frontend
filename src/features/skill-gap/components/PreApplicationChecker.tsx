"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, LockKeyhole, Sparkles } from "lucide-react";
import { Alert, Badge, Button, Card, CardContent, ErrorState, Input } from "@/components/ui";
import type { RequestActor } from "@/features/evaluations/services/mock-store";
import { runPreApplicationCheck } from "../services/skill-gap-api";
import type { SkillGapAnalysis } from "../types/skill-gap";

function formatLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function PreApplicationChecker({ actor }: { actor: RequestActor }) {
  const [jobId, setJobId] = useState("job-bi-analyst");
  const [result, setResult] = useState<SkillGapAnalysis | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedJobId = jobId.trim();
    if (!normalizedJobId) {
      setErrorMessage("Enter a job ID to check your skills.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setResult(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20_000);
    try {
      setResult(
        await runPreApplicationCheck(
          { jobId: normalizedJobId },
          actor,
          controller.signal,
        ),
      );
    } catch (error: unknown) {
      setErrorMessage(
        controller.signal.aborted
          ? "This check took too long to respond. Please try again."
          : error instanceof Error
          ? error.message
          : "Unable to run this private skill check. Please try again.",
      );
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="grid gap-5 bg-midnight-navy p-5 text-inverse sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10">
            <Sparkles aria-hidden="true" className="size-5 text-accent" />
          </div>
          <div>
            <h2 className="type-h4">Check your skills before applying</h2>
            <p className="mt-1 max-w-2xl text-sm text-white/75">
              Get a private comparison against a job&apos;s requirements. This
              check does not submit or create an application.
            </p>
          </div>
        </div>
        <Badge className="w-fit bg-white/10 text-white">Private check</Badge>
      </div>

      <CardContent className="grid gap-5 p-5 sm:p-6">
        <form
          aria-label="Pre-application skill check"
          className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
          onSubmit={handleSubmit}
        >
          <Input
            autoComplete="off"
            helperText="Use the job ID from the listing."
            id="pre-application-job-id"
            label="Job ID"
            maxLength={128}
            onChange={(event) => setJobId(event.target.value)}
            placeholder="e.g. job-bi-analyst"
            value={jobId}
          />
          <Button
            disabled={loading}
            leftIcon={<LockKeyhole aria-hidden="true" />}
            loading={loading}
            rightIcon={!loading ? <ArrowRight aria-hidden="true" /> : undefined}
            type="submit"
          >
            Check privately
          </Button>
        </form>

        {errorMessage && (
          <ErrorState
            className="border border-error/25"
            description={errorMessage}
            title="We couldn’t complete the skill check"
          />
        )}

        {loading && (
          <div aria-live="polite" className="rounded-xl bg-surface-secondary p-4" role="status">
            Comparing your profile with this job’s requirements…
          </div>
        )}

        {result && (
          <section
            aria-label="Private pre-application result"
            aria-live="polite"
            className="grid gap-4 rounded-xl border border-border bg-background p-4 sm:grid-cols-[auto_1fr]"
            role="status"
          >
            <div className="grid size-16 place-items-center rounded-full bg-accent/10 text-xl font-bold tabular-nums text-teal-hover">
              {result.readinessScore}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-foreground">
                  Your readiness snapshot
                </h3>
                <Badge variant="information">
                  {result.mandatoryCoveragePct}% mandatory coverage
                </Badge>
              </div>
              <p className="mt-1 text-sm text-secondary-foreground">
                {formatLabel(result.readinessTier)} ·{" "}
                {result.criticalCount} critical, {result.moderateCount} moderate
                and {result.minorCount} minor gaps
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {result.items.slice(0, 4).map((item) => (
                  <li
                    className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2 text-sm"
                    key={`${item.canonicalSkillId ?? item.skillName}-${item.requirementType}`}
                  >
                    <span className="truncate font-medium text-foreground">
                      {item.skillName}
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      {formatLabel(item.gapStatus)}
                    </span>
                  </li>
                ))}
              </ul>
              {result.candidateGrowthReport && (
                <p className="mt-3 text-sm leading-6 text-secondary-foreground">
                  {result.candidateGrowthReport}
                </p>
              )}
              <Alert className="mt-3" variant="information">
                This result is private and advisory. No application was created.
              </Alert>
            </div>
          </section>
        )}
      </CardContent>
    </Card>
  );
}
