"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import {
  Alert,
  Button,
  Modal,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { useMockSession } from "../../hooks/mock-session";
import {
  getOverrideReasonCodes,
  submitEvaluationOverride,
} from "../../services";
import {
  EvaluationApiError,
  type CandidateEvaluation,
  type EvaluationOverrideRecord,
  type OverrideRating,
  type ReasonCode,
} from "../../types";
import { OVERRIDE_RATING_LABELS, ScoreComparison } from "./ScoreComparison";

const RATING_OPTIONS: OverrideRating[] = [
  "STRONG_FIT",
  "GOOD_FIT",
  "HOLD",
  "NOT_SUITABLE",
];

const MAX_COMMENTARY = 1000;

export function OverrideDialog({
  open,
  onClose,
  evaluation,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  evaluation: CandidateEvaluation;
  onSuccess: (record: EvaluationOverrideRecord) => void;
}) {
  const { user } = useMockSession();
  const notify = useToast();

  const [reasonCodes, setReasonCodes] = useState<ReasonCode[]>([]);
  const [rating, setRating] = useState<OverrideRating | null>(
    evaluation.latest_override?.override_rating ?? null,
  );
  const [reasonCode, setReasonCode] = useState<string>("");
  const [commentary, setCommentary] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    getOverrideReasonCodes(user)
      .then((codes) => {
        if (active) setReasonCodes(codes);
      })
      .catch(() => {
        if (active) setReasonCodes([]);
      });
    return () => {
      active = false;
    };
  }, [open, user]);

  const handleClose = () => {
    setFormError(null);
    onClose();
  };

  const selectedReason = reasonCodes.find((rc) => rc.code === reasonCode);

  const handleSubmit = async () => {
    if (!rating) {
      setFormError("Please select an adjusted fit rating.");
      return;
    }
    if (!reasonCode) {
      setFormError("Please select a standardized reason code.");
      return;
    }
    if (selectedReason?.requires_commentary && !commentary.trim()) {
      setFormError(
        "Written justification commentary is mandatory for this reason code.",
      );
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const record = await submitEvaluationOverride(
        evaluation.evaluation_id,
        {
          override_rating: rating,
          reason_code: reasonCode,
          commentary: commentary.trim() || undefined,
        },
        user,
      );
      notify({
        variant: "success",
        message: "Override recorded. Original AI baseline preserved in history.",
      });
      setReasonCode("");
      setCommentary("");
      onSuccess(record);
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof EvaluationApiError
          ? err.userMessage
          : "Unable to record override. Please try again.";
      setFormError(msg);
      notify({ variant: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const reasonOptions = [
    { value: "", label: "Select a reason code…" },
    ...reasonCodes.map((rc) => ({
      value: rc.code,
      label: rc.label,
    })),
  ];

  const selectedReasonObj = reasonCodes.find((rc) => rc.code === reasonCode);

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="lg"
      title="Override AI Fit Rating"
      description={`Recording a human adjustment for ${evaluation.candidate_label} (${evaluation.job_title}).`}
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={submitting}
            disabled={!rating || !reasonCode}
            onClick={handleSubmit}
          >
            Submit override
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <ScoreComparison
          aiScore={evaluation.composite_compatibility_score}
          aiTier={evaluation.match_tier}
          penaltyCapApplied={evaluation.rank_components_json.penalty_cap_applied}
          humanRating={rating}
        />

        {formError && <Alert variant="error">{formError}</Alert>}

        {/* Required Rating Radio Cards */}
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-foreground">
            Adjusted fit rating <span className="text-error-text">*</span>
          </legend>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {RATING_OPTIONS.map((opt) => {
              const selected = rating === opt;
              return (
                <label
                  key={opt}
                  className={`rq-focus flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-center text-sm font-semibold transition-colors ${
                    selected
                      ? "border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-500/30"
                      : "border-border bg-surface text-foreground hover:bg-surface-secondary"
                  }`}
                >
                  <input
                    type="radio"
                    name="override-rating"
                    value={opt}
                    checked={selected}
                    onChange={() => {
                      setRating(opt);
                      setFormError(null);
                    }}
                    className="sr-only"
                  />
                  <span>{OVERRIDE_RATING_LABELS[opt]}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Required Reason Code (loaded from API) */}
        <div className="space-y-1">
          <Select
            label="Reason code *"
            value={reasonCode}
            options={reasonOptions}
            onChange={(e) => {
              setReasonCode(e.target.value);
              setFormError(null);
            }}
          />
          {selectedReasonObj && (
            <p className="text-xs text-muted">{selectedReasonObj.description}</p>
          )}
        </div>

        {/* Optional Commentary */}
        <div className="space-y-1">
          <Textarea
            label="Supporting commentary (optional)"
            placeholder="Add context from portfolio review, technical call, or domain expertise..."
            maxLength={MAX_COMMENTARY}
            rows={3}
            value={commentary}
            onChange={(e) => setCommentary(e.target.value)}
          />
          <p className="text-right text-xs tabular-nums text-muted">
            {commentary.length} / {MAX_COMMENTARY}
          </p>
        </div>

        {/* Audit trail guarantee */}
        <div className="flex items-start gap-2 rounded-lg border border-border bg-surface-secondary/60 p-3 text-xs text-muted">
          <ShieldCheck
            aria-hidden
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-600"
          />
          <p>
            The original AI result will be kept unchanged. Your override is
            appended to the audit trail with your name (
            <strong className="text-foreground">{user.name}</strong>), role (
            <strong className="text-foreground">
              {user.role.replace("_", " ")}
            </strong>
            ), and UTC timestamp.
          </p>
        </div>
      </div>
    </Modal>
  );
}
