"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui";
import type { Job } from "../types/job";
import { formatDate, formatSalary } from "../utils/jobDetails";
import { bookmarkProfiles } from "../services/demoCandidate";
import {
  cvs,
  questionsFor,
  validateDraft,
  type Draft,
} from "../services/application";
import { demoApplications } from "../services/demoApplications";
import { MatchRing } from "./MatchRing";
import { ChooseCV, Questions } from "./ApplicationFields";
import styles from "./application.module.css";
import motion from "./jobMotion.module.css";

const panel =
  "rounded-xl border border-border bg-surface p-4 sm:p-6";

const steps = [
  ["Choose your CV", "Pick a version"],
  ["Questions & consent", "A few quick answers"],
  ["Review & submit", "Check your details"],
];

function Progress({
  job,
  step,
}: {
  job: Job;
  step: number;
}) {
  const score = bookmarkProfiles[job.id]?.match;

  return (
    <>
      {/* Job summary */}
      <section
        aria-label="Job summary"
        className="
          flex flex-wrap items-center gap-5
          rounded-xl border border-border
          bg-surface p-4
        "
      >
        <div className="flex grow items-center gap-3">
          <span
            aria-hidden
            className="
              grid size-11 shrink-0 place-items-center
              rounded-xl bg-accent font-bold
            "
          >
            {job.companyInitials}
          </span>

          <div>
            <p className="text-[11px] font-bold uppercase text-secondary-foreground">
              You’re applying for
            </p>

            <strong>{job.title}</strong>

            <span className="text-secondary-foreground">
              {" "}
              · {job.company} · {job.arrangement}
            </span>
          </div>
        </div>

        {[
          ["Salary", formatSalary(job)],
          [
            "Job type",
            job.employmentType + " · " + job.seniority,
          ],
          ["Closes", formatDate(job.closesAt)],
        ].map(([label, value]) => (
          <div key={label} className="text-[13px]">
            <p className="text-secondary-foreground">
              {label}
            </p>

            <strong>{value}</strong>
          </div>
        ))}

        {score != null && (
          <div
            className="
              flex items-center gap-2
              text-xs font-semibold
              sm:border-l sm:border-border sm:pl-5
            "
          >
            <MatchRing
              score={score}
              size={48}
              animateCount
            />

            Demo match
          </div>
        )}
      </section>

      {/* Wizard progress */}
      <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="type-page-title">
            Apply for {job.title}
          </h1>

          <p
            aria-live="polite"
            className="text-[13px] text-secondary-foreground"
          >
            Step {step + 1} of 3 · Synthetic demo
          </p>
        </div>

        <ol className="mt-4 grid grid-cols-3 gap-2">
          {steps.map(([name, hint], i) => (
            <li
              key={name}
              aria-current={
                step === i ? "step" : undefined
              }
            >
              <div className="mb-3 h-1 overflow-hidden rounded-full bg-border">
                <div
                  className={`
                    h-full bg-primary
                    ${styles.progress}
                    ${
                      i <= step
                        ? "scale-x-100"
                        : "scale-x-0"
                    }
                  `}
                />
              </div>

              <div
                className={`
                  flex flex-col gap-2 text-xs
                  sm:flex-row sm:items-center sm:text-sm
                  ${
                    i > step
                      ? "text-secondary-foreground"
                      : ""
                  }
                `}
              >
                <span
                  className={`
                    grid size-8 shrink-0 place-items-center
                    rounded-full border-2 font-bold
                    motion-safe:transition-colors
                    ${
                      i < step
                        ? "border-primary bg-primary text-inverse"
                        : i === step
                          ? "border-primary text-primary"
                          : "border-border"
                    }
                  `}
                >
                  {i < step ? (
                    <Check
                      size={16}
                      aria-label="Complete"
                    />
                  ) : (
                    i + 1
                  )}
                </span>

                <div className="wrap-anywhere">
                  <strong>{name}</strong>

                  <p className="hidden text-xs text-secondary-foreground sm:block">
                    {hint}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

export function ApplicationWizard({
  job,
}: {
  job: Job;
}) {
  const router = useRouter();

  const [step, setStep] = useState(0);

  const [draft, update] = useState<Draft>({
    cvId: (cvs.find((cv) => cv.primary) ?? cvs[0]).id,
    answers: {},
    note: "",
    consent: false,
  });

  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  const heading = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const previousStep = useRef(step);

  const questions = questionsFor(job);
  const errors = validateDraft(draft, questions);
  const cv = cvs.find((item) => item.id === draft.cvId)!;

  // Reset scroll whenever the wizard step changes.
  // Preserve keyboard focus without scrolling to the hidden heading.
  useEffect(() => {
    if (previousStep.current === step) return;

    previousStep.current = step;

    const frame = window.requestAnimationFrame(() => {
      heading.current?.focus({
        preventScroll: true,
      });

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [step]);

  function go(next: number) {
    setFailure("");
    setChecked(false);
    setStep(next);
  }

  async function advance(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting.current) return;

    if (step === 0) {
      return go(1);
    }

    if (Object.keys(errors).length) {
      setChecked(true);

      const form = event.currentTarget;

      requestAnimationFrame(() => {
        form
          .querySelector<HTMLElement>(
            '[aria-invalid="true"]'
          )
          ?.focus();
      });

      return;
    }

    if (step === 1) {
      return go(2);
    }

    submitting.current = true;
    setBusy(true);

    try {
      await demoApplications.submit(job.id, draft);

      router.replace(
        `/candidate/apply/${job.id}/confirmation`
      );
    } catch {
      submitting.current = false;
      setBusy(false);

      setFailure(
        "Couldn’t save this demo. Check that the job is open and browser storage is available."
      );
    }
  }

  return (
    <>
      <Progress job={job} step={step} />

      <form
        noValidate
        onSubmit={advance}
        className="space-y-4"
      >
        <h2
          ref={heading}
          tabIndex={-1}
          className="sr-only"
        >
          {steps[step][0]}
        </h2>

        <section
          key={step}
          className={`${panel} ${motion.enter}`}
        >
          {step === 0 ? (
            <ChooseCV
              selected={draft.cvId}
              choose={(cvId) =>
                update({
                  ...draft,
                  cvId,
                })
              }
            />
          ) : step === 1 ? (
            <Questions
              questions={questions}
              draft={draft}
              update={update}
              errors={checked ? errors : {}}
            />
          ) : (
            <div className="space-y-4 wrap-anywhere">
              <h2 className="text-lg font-bold">
                Review your application
              </h2>

              {/* Selected CV */}
              <div
                className="
                  flex flex-wrap items-center
                  justify-between gap-2
                  rounded-lg bg-surface-secondary p-4
                "
              >
                <div>
                  <strong>
                    {cv.name} · v{cv.version}
                  </strong>

                  <p>
                    {cv.verified
                      ? "Verified"
                      : "3 fields to check"}
                  </p>
                </div>

                <Button
                  type="button"
                  disabled={busy}
                  variant="outline"
                  onClick={() => go(0)}
                >
                  Edit CV
                </Button>
              </div>

              {/* Screening answers */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">
                  Questions &amp; consent
                </h3>

                <Button
                  type="button"
                  disabled={busy}
                  variant="outline"
                  onClick={() => go(1)}
                >
                  Edit answers
                </Button>
              </div>

              <dl className="divide-y divide-border">
                {[
                  ...questions.map((q) => [
                    q.question,
                    draft.answers[q.questionId],
                  ]),
                  ["Cover note", draft.note],
                  [
                    "Processing consent",
                    draft.consent
                      ? "Confirmed"
                      : "Missing",
                  ],
                ].map(([label, value]) => (
                  <div key={label} className="py-3">
                    <dt className="text-secondary-foreground">
                      {label}
                    </dt>

                    <dd className="mt-1 whitespace-pre-wrap">
                      {value?.trim() || "Not provided"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </section>

        {/* Demo notice */}
        <p className="text-xs text-secondary-foreground">
          Use fictional information only. This demo saves a
          receipt in this browser. Your answers stay in
          memory and nothing is sent to an employer.
        </p>

        {failure && (
          <p role="alert" className="text-error-text">
            {failure}
          </p>
        )}

        {/* Navigation buttons */}
        <div className="flex flex-wrap justify-between gap-3">
          {step === 0 ? (
            <Link
              href={`/jobs/${job.id}`}
              className="
                rq-focus inline-flex min-h-11 items-center
                rounded-lg border border-border
                bg-surface px-5 font-semibold
                hover:bg-surface-secondary
              "
            >
              Cancel
            </Link>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => go(step - 1)}
            >
              Back
            </Button>
          )}

          <Button
            type="submit"
            loading={busy}
            className="
              min-h-11 gap-2 rounded-lg px-5
              motion-safe:transition-transform
              motion-safe:active:scale-95
            "
          >
            {busy
              ? "Saving demo…"
              : step === 2
                ? "Submit demo application"
                : "Continue"}

            <ArrowRight size={16} aria-hidden />
          </Button>
        </div>
      </form>
    </>
  );
}