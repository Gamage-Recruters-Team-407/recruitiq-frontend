"use client";

import type { PersonalInfo } from "../../types/cvReview";
import { TextIcon, UserIcon } from "../CvIcons";
import { CheckNote, ConfidenceTag, Field, SectionCard, SourceButton, inputClass, isLow, issueFor, type SectionProps } from "./ReviewKit";

const FIELDS: { key: "fullName" | "email" | "phone" | "location"; label: string; type: "text" | "email" | "tel"; required?: boolean }[] = [
  { key: "fullName", label: "Full name", type: "text", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "location", label: "City / country", type: "text" },
];

export function PersonalSection({ profile, update, markReviewed, reviewed, issues, threshold, onOpenPage, disabled }: SectionProps) {
  const info = profile.personalInfo;
  const setField = (key: keyof Omit<PersonalInfo, "links">, value: string) =>
    update((p) => ({ ...p, personalInfo: { ...p.personalInfo, [key]: { ...p.personalInfo[key], value } } }), [`personal.${key}`]);

  return (
    <SectionCard
      id="personal"
      icon={<UserIcon width={18} height={18} />}
      iconTone="bg-primary/10 text-primary"
      title="Personal details"
      subtitle="How employers can reach you"
      issueCount={issues.length}
      action={<SourceButton source={info.fullName.source} onOpen={onOpenPage} />}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => {
          const field = info[f.key];
          const issue = issueFor(issues, `personal.${f.key}`);
          const low = isLow(field.confidence, threshold) && !reviewed.has(`personal.${f.key}`);
          return (
            <div key={f.key} className="space-y-1.5">
              <Field
                id={`personal-${f.key}`}
                label={f.label}
                type={f.type}
                required={f.required}
                value={field.value}
                disabled={disabled}
                onChange={(v) => setField(f.key, v)}
                warn={low}
                error={issue?.blocking}
                aside={<ConfidenceTag confidence={field.confidence} threshold={threshold} checked={reviewed.has(`personal.${f.key}`)} />}
              />
              {issue && !issue.blocking && (
                <CheckNote onLooksRight={() => markReviewed(`personal.${f.key}`)}>Is this right? Compare it with your CV.</CheckNote>
              )}
            </div>
          );
        })}
      </div>

      <div>
        <label htmlFor="personal-links" className="mb-1 block text-xs font-medium text-secondary-foreground">
          Links (LinkedIn, GitHub, portfolio) · one per line
        </label>
        <textarea
          id="personal-links"
          rows={2}
          value={info.links.join("\n")}
          disabled={disabled}
          onChange={(e) =>
            update((p) => ({ ...p, personalInfo: { ...p.personalInfo, links: e.target.value.split("\n") } }))
          }
          className={`${inputClass} border-muted`}
        />
      </div>
    </SectionCard>
  );
}

export function SummarySection({ profile, update, markReviewed, reviewed, issues, threshold, onOpenPage, disabled }: SectionProps) {
  const s = profile.professionalSummary;
  const issue = issueFor(issues, "summary");
  return (
    <SectionCard
      id="summary"
      icon={<TextIcon width={18} height={18} />}
      iconTone="bg-slate-100 text-slate-600"
      title="Professional summary"
      subtitle="A short intro about you"
      issueCount={issues.length}
      action={<SourceButton source={s.source} onOpen={onOpenPage} />}
    >
      <div className="flex justify-end">
        <ConfidenceTag confidence={s.confidence} threshold={threshold} checked={reviewed.has("summary")} />
      </div>
      <textarea
        id="summary-text"
        aria-label="Professional summary"
        rows={3}
        maxLength={1000}
        value={s.value}
        disabled={disabled}
        onChange={(e) => update((p) => ({ ...p, professionalSummary: { ...p.professionalSummary, value: e.target.value } }), ["summary"])}
        className={`${inputClass} ${issue ? "border-[#F59E0B] bg-[#FFFBEB]" : "border-muted"}`}
        placeholder="e.g. Software engineer with 3 years of experience in web development."
      />
      {issue && <CheckNote onLooksRight={() => markReviewed("summary")}>AI wasn&apos;t sure it read this correctly.</CheckNote>}
    </SectionCard>
  );
}