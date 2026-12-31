"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { cvService } from "../../services/cvService";
import type { CertificationEntry, Proficiency, SkillEntry, SkillOption } from "../../types/cvReview";
import { newId } from "../../utils/reviewIssues";
import { AwardIcon, BoltIcon, CheckIcon, PlusIcon, TrashIcon, XIcon } from "../CvIcons";
import { AddButton, CheckNote, ConfidenceTag, EmptyHint, Field, SectionCard, SourceButton, inputClass, issueFor, type SectionProps } from "./ReviewKit";

const LEVELS: { value: Proficiency; label: string }[] = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
  { value: "EXPERT", label: "Expert" },
];

function SkillSearch({ existing, onPick, disabled }: { existing: string[]; onPick: (opt: SkillOption | { skillId: null; name: string }) => void; disabled?: boolean }) {
  const [q, setQ] = useState("");
  const [options, setOptions] = useState<SkillOption[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setOptions([]);
      return;
    }
    let live = true;
    const t = setTimeout(() => {
      cvService
        .searchSkills(term)
        .then((r) => live && setOptions(r.filter((o) => !existing.includes(o.name.toLowerCase()))))
        .catch(() => live && setOptions([]));
    }, 200);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [q, existing]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const term = q.trim();
  const exact = options.some((o) => o.name.toLowerCase() === term.toLowerCase());
  const items: (SkillOption | { skillId: null; name: string })[] = [...options, ...(term && !exact && !existing.includes(term.toLowerCase()) ? [{ skillId: null, name: term }] : [])];

  const pick = (i: number) => {
    const item = items[i];
    if (!item) return;
    onPick(item);
    setQ("");
    setOpen(false);
    setActive(0);
  };

  return (
    <div ref={boxRef} className="relative">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Add a skill
      </label>
      <input
        id={`${listId}-input`}
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        value={q}
        disabled={disabled}
        placeholder="Add a skill, e.g. Python"
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, items.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            pick(active);
          } else if (e.key === "Escape") setOpen(false);
        }}
        className={`${inputClass} border-muted`}
      />
      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-lg">
          {items.map((o, i) => (
            <li
              key={`${o.skillId ?? "new"}-${o.name}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(i);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-center justify-between px-3 py-2 text-sm", i === active ? "bg-primary/10 text-primary" : "text-foreground")}
            >
              <span>{o.skillId ? o.name : `Add "${o.name}" as a new skill tag`}</span>
              {!o.skillId && <span className="text-xs text-secondary-foreground">Reviewed by our team</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SkillRow({ s, props }: { s: SkillEntry; props: SectionProps }) {
  const { update, markReviewed, issues, threshold, disabled } = props;
  const issue = issueFor(issues, `skill:${s.id}`);
  const change = (patch: Partial<SkillEntry>) =>
    update((p) => ({ ...p, skills: p.skills.map((x) => (x.id === s.id ? { ...x, ...patch } : x)) }), [`skill:${s.id}`]);
  const evidenced = s.origin === "AI_PARSED" && !!s.sourceSection;

  return (
    <li className={cn("rounded-xl border p-3", issue ? "border-[#F59E0B]/50 bg-[#FFFBEB]" : "border-border")}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("size-2 shrink-0 rounded-full", evidenced ? "bg-[#14B8A6]" : "bg-[#8B5CF6]")} aria-hidden />
        <p className="text-sm font-semibold text-foreground">{s.name}</p>
        {s.rawText && s.rawText !== s.name && <span className="text-xs text-secondary-foreground">CV says &quot;{s.rawText}&quot;</span>}
        {!s.skillId && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">New tag · in review</span>}
        <span className="flex-1" />
        <ConfidenceTag confidence={issue ? s.confidence : null} threshold={threshold} />
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`lvl-${s.id}`}>
            Level for {s.name}
          </label>
          <select
            id={`lvl-${s.id}`}
            value={s.proficiency ?? ""}
            disabled={disabled}
            onChange={(e) => change({ proficiency: (e.target.value || null) as Proficiency | null })}
            className="rq-focus rounded-lg border border-muted bg-surface px-2 py-1.5 text-xs text-foreground"
          >
            <option value="">Level</option>
            {LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor={`yrs-${s.id}`}>
            Years using {s.name}
          </label>
          <input
            id={`yrs-${s.id}`}
            type="number"
            min={0}
            max={50}
            placeholder="Yrs"
            value={s.yearsUsed ?? ""}
            disabled={disabled}
            onChange={(e) => change({ yearsUsed: e.target.value === "" ? null : Math.max(0, Number(e.target.value)) })}
            className="rq-focus w-16 rounded-lg border border-muted bg-surface px-2 py-1.5 text-xs text-foreground"
          />
          <button
            type="button"
            aria-label={`Remove ${s.name}`}
            disabled={disabled}
            onClick={() => update((p) => ({ ...p, skills: p.skills.filter((x) => x.id !== s.id) }))}
            className="rq-focus rounded-full p-1.5 text-secondary-foreground hover:bg-error/10 hover:text-error-text"
          >
            <TrashIcon width={15} height={15} />
          </button>
        </div>
      </div>
      {issue && (
        <div className="mt-2">
          <CheckNote onLooksRight={() => markReviewed(`skill:${s.id}`)}>AI wasn&apos;t sure this skill is in your CV.</CheckNote>
        </div>
      )}
    </li>
  );
}

export function SkillsSection(props: SectionProps) {
  const { profile, update, issues, disabled } = props;
  const evidenced = profile.skills.filter((s) => s.origin === "AI_PARSED" && s.sourceSection);
  const declared = profile.skills.filter((s) => !(s.origin === "AI_PARSED" && s.sourceSection));
  const existing = profile.skills.map((s) => s.name.toLowerCase());

  const addSkill = (opt: SkillOption | { skillId: null; name: string }) =>
    update((p) => ({
      ...p,
      skills: [...p.skills, { id: newId(), skillId: opt.skillId, name: opt.name, origin: "SELF_DECLARED", sourceSection: null, proficiency: null, yearsUsed: null, confidence: null }],
    }));

  const resolveUnmapped = (id: string, action: "use" | "keep" | "remove") =>
    update((p) => {
      const u = p.unmappedSkills.find((x) => x.id === id);
      if (!u) return p;
      const rest = p.unmappedSkills.filter((x) => x.id !== id);
      if (action === "remove") return { ...p, unmappedSkills: rest };
      const skill: SkillEntry = {
        id: newId(),
        skillId: action === "use" && u.suggestion ? u.suggestion.skillId : null,
        name: action === "use" && u.suggestion ? u.suggestion.name : u.rawText,
        rawText: u.rawText,
        origin: "AI_PARSED",
        sourceSection: "Skills",
        proficiency: null,
        yearsUsed: null,
        confidence: null,
      };
      return { ...p, unmappedSkills: rest, skills: [...p.skills, skill] };
    });

  return (
    <SectionCard
      id="skills"
      icon={<BoltIcon width={18} height={18} />}
      iconTone="bg-[#8B5CF6]/10 text-[#7C3AED]"
      title="Skills"
      subtitle="Set your level and years so matching is more accurate"
      issueCount={issues.length}
    >
      {profile.unmappedSkills.length > 0 && (
        <div className="rounded-xl border border-[#F59E0B]/50 bg-[#FFFBEB] p-4">
          <p className="text-sm font-semibold text-warning-text">We couldn&apos;t match {profile.unmappedSkills.length === 1 ? "this skill" : "these skills"} to our skill list</p>
          <ul className="mt-3 space-y-2">
            {profile.unmappedSkills.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-3 py-2">
                <span className="text-sm font-semibold text-foreground">&quot;{u.rawText}&quot;</span>
                <span className="flex-1 text-xs text-secondary-foreground">{u.suggestion ? `Did you mean ${u.suggestion.name}?` : "Not in our skill list yet."}</span>
                {u.suggestion && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => resolveUnmapped(u.id, "use")}
                    className="rq-focus inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-inverse hover:bg-primary-hover"
                  >
                    <CheckIcon width={12} height={12} /> Use {u.suggestion.name}
                  </button>
                )}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => resolveUnmapped(u.id, "keep")}
                  className="rq-focus rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:bg-surface-secondary"
                >
                  Keep as new tag
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => resolveUnmapped(u.id, "remove")}
                  aria-label={`Remove ${u.rawText}`}
                  className="rq-focus rounded-full p-1.5 text-secondary-foreground hover:bg-error/10 hover:text-error-text"
                >
                  <XIcon width={14} height={14} />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-warning-text">New tags are still used for matching while our team reviews them.</p>
        </div>
      )}

      <div>
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
          <span className="size-2 rounded-full bg-[#14B8A6]" aria-hidden /> Backed by your CV · {evidenced.length}
        </p>
        {evidenced.length ? (
          <ul className="space-y-2">
            {evidenced.map((s) => (
              <SkillRow key={s.id} s={s} props={props} />
            ))}
          </ul>
        ) : (
          <EmptyHint>No skills found in your CV.</EmptyHint>
        )}
      </div>

      <div>
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
          <span className="size-2 rounded-full bg-[#8B5CF6]" aria-hidden /> Added by you · {declared.length}
        </p>
        {declared.length > 0 && (
          <ul className="mb-2 space-y-2">
            {declared.map((s) => (
              <SkillRow key={s.id} s={s} props={props} />
            ))}
          </ul>
        )}
        <SkillSearch existing={existing} onPick={addSkill} disabled={disabled} />
        <p className="mt-1.5 text-xs text-secondary-foreground">Skills you add are shown to employers as self-declared.</p>
      </div>
    </SectionCard>
  );
}

export function CertificationsSection({ profile, update, markReviewed, reviewed, issues, threshold, onOpenPage, disabled }: SectionProps) {
  const change = (id: string, patch: Partial<CertificationEntry>) =>
    update((p) => ({ ...p, certifications: p.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)) }), [`cert:${id}`]);
  const add = () => {
    const id = newId();
    update((p) => ({ ...p, certifications: [...p.certifications, { id, name: "", issuer: "", year: null, confidence: null, flags: [] }] }), [`cert:${id}`]);
  };

  return (
    <SectionCard
      id="certifications"
      icon={<AwardIcon width={18} height={18} />}
      iconTone="bg-warning/15 text-warning-text"
      title="Certifications"
      issueCount={issues.length}
      action={
        <AddButton onClick={add}>
          <PlusIcon width={14} height={14} /> Add certification
        </AddButton>
      }
    >
      {profile.certifications.length === 0 && <EmptyHint>No certifications found in your CV.</EmptyHint>}
      {profile.certifications.map((c) => {
        const issue = issueFor(issues, `cert:${c.id}`);
        const fid = (f: string) => `cert-${c.id}-${f}`;
        return (
          <article key={c.id} className={cn("rounded-xl border p-4", issue ? "border-[#F59E0B]/50 bg-[#FFFBEB]" : "border-border")}>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{c.name || "New certification"}</p>
              <ConfidenceTag confidence={c.confidence} threshold={threshold} checked={reviewed.has(`cert:${c.id}`)} />
              <SourceButton source={c.source} onOpen={onOpenPage} />
              <button
                type="button"
                aria-label={`Remove ${c.name || "this certification"}`}
                disabled={disabled}
                onClick={() => update((p) => ({ ...p, certifications: p.certifications.filter((x) => x.id !== c.id) }))}
                className="rq-focus rounded-full p-1.5 text-secondary-foreground hover:bg-error/10 hover:text-error-text"
              >
                <TrashIcon width={16} height={16} />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)]">
              <Field id={fid("name")} label="Name" required value={c.name} onChange={(v) => change(c.id, { name: v })} error={issue?.blocking} disabled={disabled} />
              <Field id={fid("issuer")} label="Issued by" value={c.issuer} onChange={(v) => change(c.id, { issuer: v })} disabled={disabled} />
              <Field
                id={fid("year")}
                label="Year"
                type="number"
                value={c.year ? String(c.year) : ""}
                onChange={(v) => change(c.id, { year: v ? Number(v) : null })}
                disabled={disabled}
              />
            </div>
            {issue && !issue.blocking && (
              <div className="mt-3">
                <CheckNote onLooksRight={() => markReviewed(`cert:${c.id}`)}>AI wasn&apos;t sure about this certification.</CheckNote>
              </div>
            )}
          </article>
        );
      })}
    </SectionCard>
  );
}