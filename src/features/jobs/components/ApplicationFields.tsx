import Link from "next/link";
import { FileText, Upload } from "lucide-react";
import { cvs, type Draft, type Question } from "../services/application";
import { formatDate } from "../utils/jobDetails";

const link = "rq-focus font-semibold text-primary-hover hover:underline";
const field = "rq-focus mt-2 block w-full rounded-lg border border-border bg-surface p-3 font-normal aria-invalid:border-error-text";

export function ChooseCV({ selected, choose }: { selected: string; choose: (id: string) => void }) {
  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="text-base font-bold">Which CV do you want to use?</legend>
      <p className="mt-1 mb-5 text-secondary-foreground">Select a synthetic CV version. Preview its summary before continuing.</p>
      {cvs.map(cv => (
        <div key={cv.id} className={`rounded-xl border p-4 motion-safe:transition-[background-color,box-shadow,border-color] ${selected === cv.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:border-primary/50"}`}>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-w-0 grow basis-64 cursor-pointer items-center gap-3">
              <input className="rq-focus size-5 shrink-0 accent-primary" type="radio" name="cv" value={cv.id} checked={selected === cv.id} onChange={() => choose(cv.id)} />
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl bg-error/10 text-error-text motion-safe:transition-transform ${selected === cv.id ? "scale-105" : ""}`}><FileText aria-hidden size={19} /></span>
              <span className="min-w-0 wrap-anywhere">
                <span className="flex flex-wrap items-center gap-2 font-bold">{cv.name}
                  {cv.primary && <span className="rounded-full bg-navy px-2 py-0.5 text-[10px] text-inverse uppercase">Primary</span>}
                </span>
                <span className="text-[13px] text-secondary-foreground">Version {cv.version} · PDF · uploaded {formatDate(cv.uploaded)}</span>
              </span>
            </label>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${cv.verified ? "bg-success/15 text-success-text" : "bg-warning/20 text-warning-text"}`}>
              {cv.verified ? "✓ Verified" : "3 fields to check"}
            </span>
            <details className="group open:w-full">
              <summary className={`cursor-pointer ${link}`}>Preview<span className="sr-only"> {cv.name}</span></summary>
              <p className="mt-2 rounded-lg bg-surface-secondary p-3">{cv.summary}</p>
            </details>
          </div>
          {!cv.verified && selected === cv.id && (
            <p className="mt-4 flex flex-wrap justify-between gap-2 rounded-lg border border-warning/50 bg-surface p-3 text-[13px] sm:ml-8">
              Check the highlighted fields in CV verification before using this version for real applications.
              <Link className={link} href="/candidate/cv-management/verification">Review &amp; verify →</Link>
            </p>
          )}
        </div>
      ))}
      <Link className="rq-focus flex flex-wrap items-center gap-3 rounded-xl border border-border p-4 hover:bg-surface-secondary" href="/candidate/cv-management/upload">
        <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary"><Upload size={18} aria-hidden /></span>
        <span className="grow font-bold">Upload a new CV<span className="block text-xs font-normal text-secondary-foreground">Open CV management</span></span>
        <span className="rounded-lg border border-primary px-4 py-2 font-semibold text-primary-hover">Go to upload</span>
      </Link>
    </fieldset>
  );
}

export function Questions({ questions, draft, update, errors }: {
  questions: Question[];
  draft: Draft;
  update: (draft: Draft) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-5">
      <h2 className="text-base font-bold">Questions &amp; consent</h2>
      {questions.map(({ questionId: id, type, question, required, options }) => {
        const value = draft.answers[id] ?? "";
        const change = (answer: string) => update({ ...draft, answers: { ...draft.answers, [id]: answer } });
        const attrs = { name: id, required, "aria-invalid": !!errors[id], "aria-describedby": errors[id] ? id + "-error" : undefined };
        const label = question + (required ? " (required)" : " (optional)");
        return (
          <div key={id}>
            {type === "yes-no" ? (
              <fieldset>
                <legend className="font-semibold">{label}</legend>
                <div className="mt-2 flex gap-3">
                  {options?.map(option => (
                    <label key={option} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-5 py-3 has-checked:border-primary has-checked:bg-primary/5">
                      <input {...attrs} className="rq-focus size-4 accent-primary" type="radio" value={option} checked={option === value} onChange={() => change(option)} />{option}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : (
              <label className="block font-semibold">{label}
                {type === "text" ? (
                  <textarea {...attrs} className={field} rows={3} value={value} maxLength={500} placeholder="Use a fictional example (up to 500 characters)" onChange={e => change(e.target.value)} />
                ) : (
                  <select {...attrs} className={field} value={value} onChange={e => change(e.target.value)}>
                    <option value="">Select an option</option>
                    {options?.map(option => <option key={option}>{option}</option>)}
                  </select>
                )}
              </label>
            )}
            {errors[id] && <p id={id + "-error"} className="mt-1 text-error-text">{errors[id]}</p>}
          </div>
        );
      })}
      <label className="block font-semibold">Cover note (optional)
        <textarea name="note" className={field} rows={4} value={draft.note} maxLength={1500} onChange={e => update({ ...draft, note: e.target.value })} />
        <span className="block text-right text-xs font-normal text-secondary-foreground">{draft.note.length} / 1,500</span>
      </label>
      <label className="flex items-start gap-3 rounded-lg bg-surface-secondary p-4">
        <input type="checkbox" className="rq-focus mt-0.5 size-5 shrink-0 accent-primary" name="consent" required checked={draft.consent}
          aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "consent-error" : undefined} onChange={e => update({ ...draft, consent: e.target.checked })} />
        I consent to processing the selected CV and answers for this demo application. (required)
      </label>
      {errors.consent && <p id="consent-error" className="text-error-text">{errors.consent}</p>}
    </div>
  );
}
