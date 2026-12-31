"use client";

import { cn } from "@/utils/cn";
import type { EducationEntry, ExperienceEntry } from "../../types/cvReview";
import { newId } from "../../utils/reviewIssues";
import { BriefcaseIcon, CapIcon, PlusIcon, TrashIcon } from "../CvIcons";
import { AddButton, CheckNote, ConfidenceTag, EmptyHint, Field, SectionCard, SourceButton, inputClass, issueFor, type SectionProps } from "./ReviewKit";

function RemoveButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="rq-focus rounded-full p-1.5 text-secondary-foreground hover:bg-error/10 hover:text-error-text"
    >
      <TrashIcon width={16} height={16} />
    </button>
  );
}

export function ExperienceSection({ profile, update, markReviewed, reviewed, issues, threshold, onOpenPage, disabled }: SectionProps) {
  const list = profile.workExperience;

  const change = (id: string, patch: Partial<ExperienceEntry>) =>
    update((p) => ({ ...p, workExperience: p.workExperience.map((e) => (e.id === id ? { ...e, ...patch } : e)) }), [`exp:${id}`]);
  const remove = (id: string) => update((p) => ({ ...p, workExperience: p.workExperience.filter((e) => e.id !== id) }));
  const add = () => {
    const id = newId();
    update(
      (p) => ({
        ...p,
        workExperience: [
          ...p.workExperience,
          { id, company: "", roleTitle: "", startDate: null, endDate: null, isCurrent: false, responsibilities: "", confidence: null, flags: [] },
        ],
      }),
      [`exp:${id}`],
    );
  };

  return (
    <SectionCard
      id="experience"
      icon={<BriefcaseIcon width={18} height={18} />}
      iconTone="bg-[#14B8A6]/10 text-[#0F766E]"
      title="Work experience"
      subtitle="Most recent first"
      issueCount={issues.length}
      action={
        <AddButton onClick={add}>
          <PlusIcon width={14} height={14} /> Add job
        </AddButton>
      }
    >
      {list.length === 0 && <EmptyHint>No jobs found in your CV. Add one if you have work experience.</EmptyHint>}
      {list.map((e) => {
        const issue = issueFor(issues, `exp:${e.id}`);
        const fid = (f: string) => `exp-${e.id}-${f}`;
        return (
          <article
            key={e.id}
            className={cn(
              "space-y-3 rounded-xl border p-4",
              issue ? (issue.blocking ? "border-error/40 bg-error/5" : "border-[#F59E0B]/50 bg-[#FFFBEB]") : "border-border",
            )}
          >
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
                {e.roleTitle || "New job"}
                {e.company && <span className="font-normal text-secondary-foreground"> · {e.company}</span>}
              </p>
              <ConfidenceTag confidence={e.confidence} threshold={threshold} checked={reviewed.has(`exp:${e.id}`)} />
              <SourceButton source={e.source} onOpen={onOpenPage} />
              <RemoveButton label={`Remove ${e.roleTitle || "this job"}`} onClick={() => remove(e.id)} disabled={disabled} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field id={fid("role")} label="Job title" required value={e.roleTitle} onChange={(v) => change(e.id, { roleTitle: v })} error={issue?.blocking && !e.roleTitle.trim()} disabled={disabled} />
              <Field id={fid("company")} label="Company" required value={e.company} onChange={(v) => change(e.id, { company: v })} error={issue?.blocking && !e.company.trim()} disabled={disabled} />
              <Field
                id={fid("start")}
                label="Start month"
                type="month"
                required
                value={e.startDate ?? ""}
                onChange={(v) => change(e.id, { startDate: v || null })}
                warn={e.flags.includes("AMBIGUOUS_DATE") && !e.startDate}
                error={issue?.blocking && !e.startDate && !!e.company && !!e.roleTitle}
                disabled={disabled}
              />
              <div className="space-y-1.5">
                <Field
                  id={fid("end")}
                  label="End month"
                  type="month"
                  value={e.isCurrent ? "" : e.endDate ?? ""}
                  onChange={(v) => change(e.id, { endDate: v || null })}
                  disabled={disabled || e.isCurrent}
                  error={issue?.blocking && !e.isCurrent && !!e.startDate && (!e.endDate || e.endDate < e.startDate)}
                />
                <label className="flex w-fit cursor-pointer items-center gap-2 text-xs text-foreground">
                  <input
                    type="checkbox"
                    checked={e.isCurrent}
                    disabled={disabled}
                    onChange={(ev) => change(e.id, { isCurrent: ev.target.checked, endDate: ev.target.checked ? null : e.endDate })}
                    className="size-3.5 accent-[#2563EB]"
                  />
                  I work here now
                </label>
              </div>
            </div>

            <div>
              <label htmlFor={fid("resp")} className="mb-1 block text-xs font-medium text-secondary-foreground">
                What you did
              </label>
              <textarea
                id={fid("resp")}
                rows={2}
                value={e.responsibilities}
                disabled={disabled}
                onChange={(ev) => change(e.id, { responsibilities: ev.target.value })}
                className={`${inputClass} border-muted`}
              />
            </div>

            {issue &&
              (issue.blocking ? (
                <CheckNote tone="error">
                  {issue.message}.{e.rawDateText ? ` Your CV says "${e.rawDateText}".` : ""}
                </CheckNote>
              ) : (
                <CheckNote onLooksRight={() => markReviewed(`exp:${e.id}`)}>
                  AI wasn&apos;t sure about this job{e.rawDateText ? ` (your CV says "${e.rawDateText}")` : ""}. Check the details.
                </CheckNote>
              ))}
          </article>
        );
      })}
    </SectionCard>
  );
}

export function EducationSection({ profile, update, markReviewed, reviewed, issues, threshold, onOpenPage, disabled }: SectionProps) {
  const list = profile.education;
  const change = (id: string, patch: Partial<EducationEntry>) =>
    update((p) => ({ ...p, education: p.education.map((e) => (e.id === id ? { ...e, ...patch } : e)) }), [`edu:${id}`]);
  const remove = (id: string) => update((p) => ({ ...p, education: p.education.filter((e) => e.id !== id) }));
  const add = () => {
    const id = newId();
    update((p) => ({ ...p, education: [...p.education, { id, institution: "", degree: "", major: "", gradYear: null, confidence: null, flags: [] }] }), [`edu:${id}`]);
  };

  return (
    <SectionCard
      id="education"
      icon={<CapIcon width={18} height={18} />}
      iconTone="bg-primary/10 text-primary"
      title="Education"
      issueCount={issues.length}
      action={
        <AddButton onClick={add}>
          <PlusIcon width={14} height={14} /> Add education
        </AddButton>
      }
    >
      {list.length === 0 && <EmptyHint>No education found in your CV.</EmptyHint>}
      {list.map((e) => {
        const issue = issueFor(issues, `edu:${e.id}`);
        const fid = (f: string) => `edu-${e.id}-${f}`;
        return (
          <article
            key={e.id}
            className={cn(
              "space-y-3 rounded-xl border p-4",
              issue ? (issue.blocking ? "border-error/40 bg-error/5" : "border-[#F59E0B]/50 bg-[#FFFBEB]") : "border-border",
            )}
          >
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{[e.degree, e.major].filter(Boolean).join(" in ") || "New education"}</p>
              <ConfidenceTag confidence={e.confidence} threshold={threshold} checked={reviewed.has(`edu:${e.id}`)} />
              <SourceButton source={e.source} onOpen={onOpenPage} />
              <RemoveButton label="Remove this education" onClick={() => remove(e.id)} disabled={disabled} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id={fid("inst")} label="Institution" required value={e.institution} onChange={(v) => change(e.id, { institution: v })} error={issue?.blocking} disabled={disabled} />
              <Field id={fid("degree")} label="Degree" value={e.degree} onChange={(v) => change(e.id, { degree: v })} placeholder="e.g. BSc (Hons)" disabled={disabled} />
              <Field id={fid("major")} label="Field of study" value={e.major} onChange={(v) => change(e.id, { major: v })} disabled={disabled} />
              <Field
                id={fid("year")}
                label="Graduation year"
                type="number"
                value={e.gradYear ? String(e.gradYear) : ""}
                onChange={(v) => change(e.id, { gradYear: v ? Number(v) : null })}
                warn={e.flags.includes("MISSING_DATA") && !e.gradYear}
                placeholder="e.g. 2024"
                disabled={disabled}
              />
            </div>
            {issue && !issue.blocking && (
              <CheckNote onLooksRight={() => markReviewed(`edu:${e.id}`)}>
                {e.flags.includes("MISSING_DATA") ? "Some details were missing in your CV. Add them if you can." : "AI wasn't sure about this entry. Check the details."}
              </CheckNote>
            )}
            {issue?.blocking && <CheckNote tone="error">{issue.message}</CheckNote>}
          </article>
        );
      })}
    </SectionCard>
  );
}