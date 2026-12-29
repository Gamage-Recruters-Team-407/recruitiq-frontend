import { Clock, Cpu, FileCode2, GitBranch, Shield } from "lucide-react";
import type { CandidateEvaluation } from "../../types";

export function VersionLabels({
  evaluation,
}: {
  evaluation: Pick<
    CandidateEvaluation,
    | "cv_snapshot_id"
    | "requirement_version"
    | "scoring_policy_version"
    | "evaluation_version"
    | "prompt_model_version"
    | "reranker_version"
    | "created_at"
  >;
}) {
  const formattedDate = new Date(evaluation.created_at).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <dl
      aria-label="Evaluation version metadata"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-border bg-surface-secondary/60 px-3.5 py-2 text-xs text-muted"
    >
      <div className="inline-flex items-center gap-1.5">
        <FileCode2 aria-hidden className="h-3.5 w-3.5 text-slate-500" />
        <dt className="sr-only">CV Snapshot</dt>
        <dd className="font-mono text-foreground">{evaluation.cv_snapshot_id}</dd>
      </div>

      <div className="inline-flex items-center gap-1.5">
        <GitBranch aria-hidden className="h-3.5 w-3.5 text-slate-500" />
        <dt className="sr-only">Requirement version</dt>
        <dd>
          Req <strong className="text-foreground">v{evaluation.requirement_version}</strong> · Eval{" "}
          <strong className="text-foreground">v{evaluation.evaluation_version}</strong>
        </dd>
      </div>

      <div className="inline-flex items-center gap-1.5">
        <Shield aria-hidden className="h-3.5 w-3.5 text-slate-500" />
        <dt className="sr-only">Scoring policy</dt>
        <dd>Policy {evaluation.scoring_policy_version}</dd>
      </div>

      <div className="inline-flex items-center gap-1.5">
        <Cpu aria-hidden className="h-3.5 w-3.5 text-slate-500" />
        <dt className="sr-only">Model version</dt>
        <dd>
          {evaluation.prompt_model_version} · {evaluation.reranker_version}
        </dd>
      </div>

      <div
        className="inline-flex items-center gap-1.5"
        title={`UTC: ${evaluation.created_at}`}
      >
        <Clock aria-hidden className="h-3.5 w-3.5 text-slate-500" />
        <dt className="sr-only">Evaluated at</dt>
        <dd>Evaluated {formattedDate}</dd>
      </div>
    </dl>
  );
}
