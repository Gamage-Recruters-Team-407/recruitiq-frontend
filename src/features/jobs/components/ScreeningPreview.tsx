"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card } from "@/components/ui";
import motion from "./jobMotion.module.css";

// Optional display contract. The current mock Job type does not supply questions.
export type ScreeningPreviewQuestion = {
  questionId: string;
  question: string;
  required: boolean;
};

export function ScreeningPreview({ questions }: { questions?: readonly ScreeningPreviewQuestion[] }) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  return (
    <Card className="rounded-xl p-4 shadow-sm md:p-5">
      <h2 className="text-[14.5px] font-bold text-navy">
        <button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setOpen((previous) => !previous)}
          className="rq-focus flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-md text-left hover:text-primary">
          <span>Screening questions preview{questions ? ` (${questions.length})` : ""}</span>
          <ChevronDown aria-hidden size={18} className={`shrink-0 motion-safe:transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </h2>
      <div id={panel} data-open={open} aria-hidden={!open} inert={!open} className={motion.accordionPanel}>
        <div className={motion.accordionInner}>
          <div className="border-t border-border pt-3 text-[13.5px] leading-[1.68]">
            {questions === undefined ? (
              <p className="text-secondary-foreground">Screening questions are not available in this demo.</p>
            ) : questions.length === 0 ? (
              <p className="text-secondary-foreground">No screening questions are listed for this job.</p>
            ) : (
              <ol className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-primary">
                {questions.map((question) => (
                  <li key={question.questionId}>
                    {question.question}{question.required && <span className="ml-1 font-semibold text-error-text" aria-label="Required">*</span>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
