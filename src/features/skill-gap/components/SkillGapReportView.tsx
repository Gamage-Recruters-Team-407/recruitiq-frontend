import { Alert, Badge, Card, CardContent } from "@/components/ui";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleHelp,
  Minus,
  Target,
} from "lucide-react";
import type {
  SkillGapAudience,
  SkillGapItem,
  SkillGapReport,
  SkillGapReportItem,
} from "../types/skill-gap";

const LEVEL_ORDER = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"] as const;

const STATUS_LABELS: Record<SkillGapItem["gapStatus"], string> = {
  FULLY_MET: "Requirement met",
  TRANSFERABLE_ADJACENT: "Related experience",
  PROFICIENCY_DEFICIT: "Develop proficiency",
  MISSING: "Not evidenced",
};

const SEVERITY_TONES: Record<
  NonNullable<SkillGapItem["severity"]>,
  { label: string; tone: string; bar: string }
> = {
  CRITICAL: {
    label: "Critical",
    tone: "text-error-text",
    bar: "bg-error",
  },
  MODERATE: {
    label: "Moderate",
    tone: "text-warning-text",
    bar: "bg-warning",
  },
  MINOR: {
    label: "Minor",
    tone: "text-secondary-foreground",
    bar: "bg-muted",
  },
};

function formatLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getBadgeVariant(
  status: SkillGapItem["gapStatus"],
): "success" | "information" | "warning" | "neutral" {
  switch (status) {
    case "FULLY_MET":
      return "success";
    case "TRANSFERABLE_ADJACENT":
      return "information";
    case "PROFICIENCY_DEFICIT":
      return "warning";
    case "MISSING":
      return "neutral";
  }
}

function ReadinessRing({ score, tier }: { score: number; tier: string }) {
  const circumference = 2 * Math.PI * 42;
  const offset = circumference * (1 - score / 100);

  return (
    <div className="flex items-center gap-4">
      <svg
        aria-label={`Readiness score ${score} out of 100`}
        className="size-24 shrink-0 -rotate-90"
        role="img"
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="var(--color-surface-secondary)"
          strokeWidth="9"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="var(--color-accent)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth="9"
        />
        <text
          aria-hidden="true"
          className="rotate-90 fill-foreground text-[20px] font-bold"
          dominantBaseline="middle"
          textAnchor="middle"
          x="50"
          y="50"
        >
          {score}
        </text>
      </svg>
      <div className="min-w-0">
        <p className="type-caption text-muted">Readiness score</p>
        <p className="mt-1 font-semibold text-foreground">
          {formatLabel(tier)}
        </p>
        <p className="mt-1 text-sm text-secondary-foreground">
          Advisory only — not a hiring decision.
        </p>
      </div>
    </div>
  );
}

function ProficiencyTrack({ item }: { item: SkillGapReportItem }) {
  const targetPosition = ((LEVEL_ORDER.indexOf(item.targetLevel) + 1) / 4) * 100;
  const actualPosition = item.actualLevel
    ? ((LEVEL_ORDER.indexOf(item.actualLevel) + 1) / 4) * 100
    : 0;

  return (
    <div
      aria-label={`${item.skillName}: required ${formatLabel(item.targetLevel)}, ${
        item.actualLevel
          ? `demonstrated ${formatLabel(item.actualLevel)}`
          : "no demonstrated proficiency level"
      }`}
      className="space-y-2"
      role="img"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-muted">Proficiency comparison</span>
        <span className="font-medium text-foreground">
          {item.actualLevel ? formatLabel(item.actualLevel) : "Not reported"}
          <span className="text-muted"> / {formatLabel(item.targetLevel)} required</span>
        </span>
      </div>
      <div className="relative h-2 rounded-full bg-surface-secondary">
        {item.actualLevel && (
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-accent"
            style={{ width: `${actualPosition}%` }}
          />
        )}
        <span
          aria-hidden="true"
          className="absolute -top-1.5 h-5 w-0.5 bg-midnight-navy"
          style={{ left: `${targetPosition}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-muted">
        {LEVEL_ORDER.map((level) => (
          <span key={level}>{formatLabel(level)}</span>
        ))}
      </div>
    </div>
  );
}

function SkillItemCard({
  item,
  audience,
}: {
  item: SkillGapReportItem;
  audience: SkillGapAudience;
}) {
  const severity = item.severity ? SEVERITY_TONES[item.severity] : null;

  return (
    <li>
      <Card className="h-full">
        <CardContent className="grid gap-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h4 className="font-semibold text-foreground">{item.skillName}</h4>
              <p className="mt-1 text-xs text-muted">
                {item.requirementType === "MANDATORY"
                  ? "Required for this role"
                  : "Preferred for this role"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={item.requirementType === "MANDATORY" ? "primary" : "neutral"}>
                {item.requirementType === "MANDATORY" ? "Mandatory" : "Preferred"}
              </Badge>
              <Badge variant={getBadgeVariant(item.gapStatus)}>
                {STATUS_LABELS[item.gapStatus]}
              </Badge>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-surface-secondary p-3">
              <p className="type-caption text-muted">Required proficiency</p>
              <p className="mt-1 font-semibold text-foreground">
                {formatLabel(item.targetLevel)}
              </p>
            </div>
            <div className="rounded-lg bg-surface-secondary p-3">
              <p className="type-caption text-muted">Demonstrated proficiency</p>
              <p className="mt-1 font-semibold text-foreground">
                {item.actualLevel ? formatLabel(item.actualLevel) : "Not reported"}
              </p>
            </div>
          </div>

          <ProficiencyTrack item={item} />

          <p className="text-sm leading-6 text-secondary-foreground">
            {item.rationale}
          </p>

          {item.evidenceState === "NOT_EVIDENCED_IN_CV" && (
            <Alert className="text-xs" variant="information">
              {audience === "candidate"
                ? "No evidence was found in the profile for this skill. That does not necessarily mean you have not used it."
                : "Not evidenced in the profile is not the same as confirmed missing. Use the suggested question to clarify."}
            </Alert>
          )}

          {audience === "recruiter" && item.verificationQuestion && (
            <div className="flex items-start gap-2 rounded-lg border border-border p-3">
              <CircleHelp
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Suggested verification question
                </p>
                <p className="mt-1 text-sm text-secondary-foreground">
                  {item.verificationQuestion}
                </p>
              </div>
            </div>
          )}

          {severity && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted">Gap severity</span>
              <span className={`font-semibold ${severity.tone}`}>
                {severity.label}
              </span>
            </div>
          )}

          {audience === "candidate" && item.gapStatus === "FULLY_MET" && (
            <div className="flex items-center gap-2 text-xs font-medium text-success-text">
              <CheckCircle2 aria-hidden="true" className="size-4" />
              Your evidence meets this requirement.
            </div>
          )}
        </CardContent>
      </Card>
    </li>
  );
}

function SeverityChart({ report }: { report: SkillGapReport }) {
  const values = [
    { key: "CRITICAL" as const, count: report.criticalCount },
    { key: "MODERATE" as const, count: report.moderateCount },
    { key: "MINOR" as const, count: report.minorCount },
  ];
  const maximum = Math.max(...values.map((entry) => entry.count), 1);

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-2">
          <Target aria-hidden="true" className="size-5 text-primary" />
          <h3 className="font-semibold text-foreground">Gap severity</h3>
        </div>
        <ul aria-label="Skill gaps by severity" className="mt-5 grid gap-4">
          {values.map(({ key, count }) => {
            const tone = SEVERITY_TONES[key];
            return (
              <li key={key} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-3">
                <span className={`text-sm font-medium ${tone.tone}`}>
                  {tone.label}
                </span>
                <div
                  aria-label={`${tone.label}: ${count} gaps`}
                  className="h-2 overflow-hidden rounded-full bg-surface-secondary"
                  role="img"
                >
                  <div
                    className={`h-full rounded-full ${tone.bar}`}
                    style={{ width: `${(count / maximum) * 100}%` }}
                  />
                </div>
                <span className="text-right text-sm font-semibold tabular-nums text-foreground">
                  {count}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-xs text-muted">
          Counts describe development areas, not a hiring recommendation.
        </p>
      </CardContent>
    </Card>
  );
}

export function SkillGapReportView({
  report,
  audience,
}: {
  report: SkillGapReport;
  audience: SkillGapAudience;
}) {
  const mandatoryItems = report.items.filter(
    (item) => item.requirementType === "MANDATORY",
  );
  const preferredItems = report.items.filter(
    (item) => item.requirementType === "PREFERRED",
  );
  const groups = [
    { title: "Mandatory skills", items: mandatoryItems },
    { title: "Preferred skills", items: preferredItems },
  ];

  return (
    <div className="space-y-6">
      {report.isOutdated && (
        <Alert variant="warning">
          This report uses an older job requirement version. Request a refreshed
          assessment before relying on the comparison.
        </Alert>
      )}

      {audience === "candidate" && report.candidateGrowthReport && (
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="type-h4 text-foreground">Your growth report</h3>
            <p className="mt-2 text-sm leading-6 text-secondary-foreground">
              {report.candidateGrowthReport}
            </p>
          </CardContent>
        </Card>
      )}

      {audience === "recruiter" && report.recruiterTrainabilityBrief && (
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="type-h4 text-foreground">Trainability brief</h3>
            <p className="mt-2 text-sm leading-6 text-secondary-foreground">
              {report.recruiterTrainabilityBrief}
            </p>
          </CardContent>
        </Card>
      )}

      <section aria-label="Readiness summary" className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-5 p-5 sm:p-6">
            <ReadinessRing
              score={report.readinessScore}
              tier={report.readinessTier}
            />
            <dl className="grid min-w-[12rem] flex-1 grid-cols-2 gap-3">
              <Metric
                label="Mandatory coverage"
                value={`${report.mandatoryCoveragePct}%`}
              />
              <Metric
                label="Preferred coverage"
                value={`${report.preferredCoveragePct}%`}
              />
              <Metric label="Critical gaps" value={report.criticalCount} />
              <Metric
                label="Moderate + minor"
                value={report.moderateCount + report.minorCount}
              />
            </dl>
          </CardContent>
        </Card>
        <SeverityChart report={report} />
      </section>

      <section aria-labelledby="skill-comparison-title" className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <ArrowUpRight aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h3
              className="type-h4 text-foreground"
              id="skill-comparison-title"
            >
              Required vs demonstrated skills
            </h3>
            <p className="mt-1 text-sm text-secondary-foreground">
              Compare role requirements with the evidence available in the profile.
            </p>
          </div>
        </div>

        {groups.map(({ title, items }) => (
          <section key={title} aria-label={title} className="space-y-3">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-foreground">{title}</h4>
              <Badge variant="neutral">{items.length}</Badge>
            </div>
            {items.length > 0 ? (
              <ul className="grid list-none gap-3 p-0 lg:grid-cols-2">
                {items.map((item, index) => (
                  <SkillItemCard
                    audience={audience}
                    item={item}
                    key={`${item.canonicalSkillId ?? item.skillName}-${index}`}
                  />
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-surface p-5 text-sm text-muted">
                No {title.toLowerCase()} are included in this report.
              </div>
            )}
          </section>
        ))}
      </section>

      <p className="flex items-start gap-2 text-xs leading-5 text-muted">
        <Minus aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Skill-gap results are advisory. A missing CV mention is uncertainty, not
        proof that a skill is absent.
      </p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-bold tabular-nums text-foreground">
        {value}
      </dd>
    </div>
  );
}
