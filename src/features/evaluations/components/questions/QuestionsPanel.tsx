"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Edit3,
  MessageSquareText,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Textarea,
  useToast,
} from "@/components/ui";
import { useMockSession } from "../../hooks/mock-session";
import { updateSuggestedQuestion } from "../../services";
import {
  EvaluationApiError,
  type SuggestedQuestion,
  type SuggestedQuestionStatus,
} from "../../types";
import { AiGeneratedTag } from "../common/SourceTag";

const STATUS_META: Record<
  SuggestedQuestionStatus,
  { label: string; variant: "neutral" | "success" | "information" | "warning" }
> = {
  SUGGESTED: { label: "Suggested", variant: "neutral" },
  ADOPTED: { label: "Adopted", variant: "success" },
  EDITED: { label: "Edited", variant: "information" },
  DISMISSED: { label: "Dismissed", variant: "warning" },
};

/**
 * FR-EVL-004: Role-specific interview focus questions (4–6 cards) with Expected Strong Answer Indicators.
 * Supports Adopt, inline Edit, Dismiss (with optimistic updates + rollback), and Copy to scorecard.
 * Hidden for Super Admin per SRS §12.6.
 */
export function QuestionsPanel({
  evaluationId,
  initialQuestions,
  canEditActions,
  isLocked,
}: {
  evaluationId: string;
  initialQuestions: SuggestedQuestion[];
  canEditActions: boolean;
  isLocked: boolean;
}) {
  const { user } = useMockSession();
  const notify = useToast();

  const [questions, setQuestions] =
    useState<SuggestedQuestion[]>(initialQuestions);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);

  if (questions.length === 0) {
    return null;
  }

  const toggleIndicators = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const applyOptimisticUpdate = async (
    questionId: string,
    nextStatus: SuggestedQuestionStatus,
    editedText?: string,
  ) => {
    const previous = questions;
    setBusyId(questionId);

    // Optimistic UI update
    setQuestions((curr) =>
      curr.map((q) =>
        q.id === questionId
          ? {
              ...q,
              status: nextStatus,
              edited_text:
                editedText !== undefined ? editedText : q.edited_text,
              updated_at: new Date().toISOString(),
            }
          : q,
      ),
    );

    try {
      const saved = await updateSuggestedQuestion(
        evaluationId,
        questionId,
        { status: nextStatus, edited_text: editedText },
        user,
      );
      setQuestions((curr) =>
        curr.map((q) => (q.id === questionId ? saved : q)),
      );
      if (nextStatus === "EDITED") {
        setEditingId(null);
        setDraftText("");
      }
      notify({
        variant: "success",
        message: `Question marked as ${STATUS_META[nextStatus].label.toLowerCase()}.`,
      });
    } catch (err: unknown) {
      // Rollback on failure
      setQuestions(previous);
      const msg =
        err instanceof EvaluationApiError
          ? err.userMessage
          : "Unable to update question status.";
      notify({ variant: "error", message: msg });
    } finally {
      setBusyId(null);
    }
  };

  const handleCopy = async (q: SuggestedQuestion) => {
    const activeText =
      q.status === "EDITED" && q.edited_text ? q.edited_text : q.question;
    const formatted = [
      `Question (${q.target_skill}): ${activeText}`,
      `Rationale: ${q.rationale}`,
      `Expected Strong Answer Indicators:`,
      ...q.strong_answer_indicators.map((ind) => `- ${ind}`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(formatted);
      notify({
        variant: "success",
        message: "Question and answer indicators copied to clipboard.",
      });
    } catch {
      notify({
        variant: "warning",
        message: "Clipboard access unavailable in this browser context.",
      });
    }
  };

  return (
    <section
      aria-label="Suggested role-specific interview questions"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <MessageSquareText aria-hidden className="h-5 w-5 text-violet-700" />
          <h2 className="text-lg font-semibold text-foreground">
            Suggested Interview Focus Questions ({questions.length})
          </h2>
          <AiGeneratedTag />
        </div>
        <p className="text-xs text-muted">
          Adopt, edit, dismiss, or copy probes into the DEV-21 interview
          scorecard.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {questions.map((q) => {
          const meta = STATUS_META[q.status];
          const isEditing = editingId === q.id;
          const isExpanded = Boolean(expandedIds[q.id]);
          const isBusy = busyId === q.id;
          const displayedQuestion =
            q.status === "EDITED" && q.edited_text ? q.edited_text : q.question;

          return (
            <Card
              key={q.id}
              className={
                q.status === "DISMISSED" ? "opacity-65" : "border-violet-200/70"
              }
            >
              <CardHeader className="space-y-2 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="information">{q.target_skill}</Badge>
                  <Badge variant={meta.variant}>{meta.label}</Badge>
                </div>

                {isEditing ? (
                  <div className="space-y-2 pt-1">
                    <Textarea
                      label="Edit question text"
                      rows={3}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        loading={isBusy}
                        disabled={!draftText.trim()}
                        onClick={() =>
                          applyOptimisticUpdate(
                            q.id,
                            "EDITED",
                            draftText.trim(),
                          )
                        }
                      >
                        Save edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => {
                          setEditingId(null);
                          setDraftText("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <CardTitle className="text-sm font-semibold leading-snug">
                    {displayedQuestion}
                  </CardTitle>
                )}
              </CardHeader>

              <CardContent className="space-y-3 pt-0">
                <p className="text-xs leading-relaxed text-muted">
                  <strong className="text-foreground">Rationale:</strong>{" "}
                  {q.rationale}
                </p>

                {/* Collapsible Expected Strong Answer Indicators */}
                <div className="rounded-lg border border-border bg-surface-secondary/50">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleIndicators(q.id)}
                    className="rq-focus flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-foreground"
                  >
                    <span>
                      Expected strong answer indicators (
                      {q.strong_answer_indicators.length})
                    </span>
                    {isExpanded ? (
                      <ChevronUp aria-hidden className="h-4 w-4 text-muted" />
                    ) : (
                      <ChevronDown aria-hidden className="h-4 w-4 text-muted" />
                    )}
                  </button>
                  {isExpanded && (
                    <ul className="list-disc space-y-1 border-t border-border px-7 py-2.5 text-xs text-muted">
                      {q.strong_answer_indicators.map((ind, idx) => (
                        <li key={idx}>{ind}</li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {canEditActions && !isLocked && !isEditing && (
                    <>
                      <Button
                        size="sm"
                        variant={q.status === "ADOPTED" ? "success" : "outline"}
                        disabled={isBusy || q.status === "ADOPTED"}
                        leftIcon={<Check />}
                        onClick={() => applyOptimisticUpdate(q.id, "ADOPTED")}
                      >
                        {q.status === "ADOPTED" ? "Adopted" : "Adopt"}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        leftIcon={<Edit3 />}
                        onClick={() => {
                          setEditingId(q.id);
                          setDraftText(displayedQuestion);
                        }}
                      >
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={isBusy || q.status === "DISMISSED"}
                        leftIcon={<X />}
                        onClick={() => applyOptimisticUpdate(q.id, "DISMISSED")}
                      >
                        Dismiss
                      </Button>
                    </>
                  )}

                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Copy />}
                    onClick={() => handleCopy(q)}
                  >
                    Copy to scorecard
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
