"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, BriefcaseBusiness, Sparkles, Award, FolderKanban } from "lucide-react";
import { Button, Card, ConfirmDialog } from "@/components/ui";
import { CandidateLayout } from "./candidate-layout";
import { useCandidateDraft } from "./use-candidate-draft";
import { isRecordList, totalExperience, validLink, validMonth, type RecordItem } from "./record-utils";

type Section = "experience" | "skills" | "certifications" | "projects";
type Field = { key: string; label: string; required?: boolean; type?: string; options?: string[] };

const fields: Record<Section, Field[]> = {
  experience: [
    { key: "name", label: "Job title", required: true },
    { key: "company", label: "Company", required: true },
    { key: "location", label: "Location" },
    { key: "employment", label: "Employment type", options: ["Full-time", "Part-time", "Internship", "Contract", "Freelance", "Volunteer"] },
    { key: "start", label: "Start date", type: "month", required: true },
    { key: "end", label: "End date", type: "month", required: true },
    { key: "current", label: "I currently work here", type: "checkbox" },
    { key: "description", label: "Responsibilities & achievements", type: "textarea" },
  ],
  skills: [
    { key: "name", label: "Skill name", required: true },
    { key: "category", label: "Category", options: ["Technical", "Soft skill", "Language", "Domain knowledge", "Other"] },
    { key: "level", label: "Proficiency", options: ["Beginner", "Intermediate", "Advanced", "Expert"], required: true },
    { key: "years", label: "Years of experience", required: true },
    { key: "description", label: "Supporting experience or evidence", type: "textarea" },
  ],
  certifications: [
    { key: "name", label: "Certification or license", required: true },
    { key: "issuer", label: "Issuing organization", required: true },
    { key: "issued", label: "Issue date", type: "month", required: true },
    { key: "expires", label: "Expiry date (if applicable)", type: "month" },
    { key: "credential", label: "Credential ID" },
    { key: "url", label: "Credential URL" },
  ],
  projects: [
    { key: "name", label: "Project name", required: true },
    { key: "role", label: "Your role" },
    { key: "technologies", label: "Technologies used" },
    { key: "start", label: "Start date", type: "month" },
    { key: "end", label: "End date", type: "month" },
    { key: "description", label: "Project description", required: true, type: "textarea" },
    { key: "url", label: "Project / portfolio URL" },
  ],
};

const details = {
  experience: { title: "Work experience", subtitle: "Manage your employment history and professional achievements.", singular: "experience", icon: BriefcaseBusiness, empty: "Add your first work experience." },
  skills: { title: "Skills", subtitle: "Manage your skills and proficiency levels.", singular: "skill", icon: Sparkles, empty: "Add your first skill." },
  certifications: { title: "Certifications & licenses", subtitle: "Manage your professional qualifications and credentials.", singular: "certification", icon: Award, empty: "Add your first certification." },
  projects: { title: "Projects & portfolio", subtitle: "Showcase your work, projects and professional links.", singular: "project", icon: FolderKanban, empty: "Add your first project." },
};

const inputClass = "min-h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function blankRecord(section: Section): RecordItem {
  const record: RecordItem = { id: "" };
  for (const field of fields[section]) {
    record[field.key] = field.type === "checkbox" ? "false" : field.options?.[0] ?? "";
  }
  return record;
}

function summary(section: Section, item: RecordItem) {
  if (section === "experience") return [item.company, item.employment, item.location].filter(Boolean).join(" · ");
  if (section === "skills") return [item.category, item.level, item.years ? item.years + " years" : ""].filter(Boolean).join(" · ");
  if (section === "certifications") return item.issuer;
  return [item.role, item.technologies].filter(Boolean).join(" · ");
}

function dateSummary(section: Section, item: RecordItem) {
  if (section === "certifications") return [item.issued && "Issued " + item.issued, item.expires && "Expires " + item.expires].filter(Boolean).join(" · ");
  if (section === "experience" || section === "projects") return [item.start, item.current === "true" ? "Present" : item.end].filter(Boolean).join(" – ");
  return "";
}

export default function RecordManager({ section }: { section: Section }) {
  const { user, data, loading, error, message, save, setMessage, currentMonth } =
    useCandidateDraft<RecordItem[]>(section, [], isRecordList);
  const [draft, setDraft] = useState<RecordItem | null>(null);
  const [removing, setRemoving] = useState<RecordItem | null>(null);
  const [formError, setFormError] = useState("");
  const config = details[section];
  const Icon = config.icon;
  const months = section === "experience" ? totalExperience(data, currentMonth) : 0;

  function openForm(item?: RecordItem) {
    setDraft(item ? { ...blankRecord(section), ...item } : blankRecord(section));
    setFormError("");
    setMessage("");
  }

  function updateField(key: string, value: string) {
    setDraft((previous) => previous ? {
      ...previous, [key]: value, ...(key === "current" && value === "true" ? { end: "" } : {})
    } : previous);
    setFormError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const next: RecordItem = { id: draft.id };
    for (const field of fields[section]) next[field.key] = (draft[field.key] || "").trim();

    for (const field of fields[section]) {
      if (field.key === "end" && section === "experience" && next.current === "true") continue;
      if (field.required && !next[field.key]) return setFormError("Please complete " + field.label.toLowerCase() + ".");
      if (field.type === "month" && next[field.key] && !validMonth(next[field.key])) return setFormError("Please enter a valid month.");
    }
    const today = new Date().toISOString().slice(0, 7);
    if ((next.start && next.start > today) || (next.issued && next.issued > today) ||
        (next.end && section === "experience" && next.end > today)) return setFormError("Employment and issue dates cannot be in the future.");
    if (next.start && next.end && next.end < next.start) return setFormError("End date cannot be before start date.");
    if (next.issued && next.expires && next.expires < next.issued) return setFormError("Expiry date cannot be before issue date.");
    if (next.url && !validLink(next.url)) return setFormError("Please enter a valid website URL.");
    if (section === "skills") {
      if (!/^\d+(\.\d+)?$/.test(next.years) || Number(next.years) > 80) return setFormError("Enter a valid number of years (0–80).");
      if (data.some(item => item.id !== next.id && item.name.toLowerCase() === next.name.toLowerCase())) return setFormError("This skill has already been added.");
    }
    if (next.url && !next.url.includes("://")) next.url = "https://" + next.url;
    const editing = Boolean(next.id);
    if (!editing) next.id = crypto.randomUUID();
    const records = editing ? data.map(item => item.id === next.id ? next : item) : [...data, next];
    if (save(records, editing ? "Changes saved in this browser tab." : "Record added in this browser tab.")) setDraft(null);
  }

  function removeRecord() {
    if (removing && save(data.filter(item => item.id !== removing.id), "Record removed.")) {
      if (draft?.id === removing.id) setDraft(null);
      setRemoving(null);
    }
  }

  return (
    <CandidateLayout user={user} loading={loading}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-xs text-slate-500">Candidate portal / {config.title}</p>
          <h1 className="text-2xl font-bold text-[#101d36]">{config.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{config.subtitle}</p>
        </div>
        <Button leftIcon={<Plus />} onClick={() => openForm()} disabled={draft !== null}>Add {config.singular}</Button>
      </div>
      {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="mb-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          {draft && (
            <Card className="space-y-4 p-5">
              <h2 className="text-lg font-semibold">{draft.id ? "Edit" : "Add"} {config.singular}</h2>
              <form className="space-y-4" onSubmit={submit}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {fields[section].map(field => {
                    if (field.key === "end" && section === "experience" && draft.current === "true") return null;
                    if (field.type === "checkbox") return (
                      <label key={field.key} className="flex items-center gap-2 text-sm sm:col-span-2">
                        <input type="checkbox" checked={draft[field.key] === "true"} onChange={e => updateField(field.key, String(e.target.checked))} className="size-4 accent-blue-600" />{field.label}
                      </label>
                    );
                    return (
                      <label key={field.key} className={"grid gap-1 text-sm font-medium " + (field.type === "textarea" ? "sm:col-span-2" : "")}>
                        {field.label}{field.required && " *"}
                        {field.options ? (
                          <select className={inputClass} value={draft[field.key]} onChange={e => updateField(field.key, e.target.value)} required={field.required}>
                            {field.options.map(option => <option key={option}>{option}</option>)}
                          </select>
                        ) : field.type === "textarea" ? (
                          <textarea className={inputClass} rows={4} value={draft[field.key]} onChange={e => updateField(field.key, e.target.value)} maxLength={2000} required={field.required} />
                        ) : (
                          <input className={inputClass} type={field.type || "text"} inputMode={field.key === "years" ? "decimal" : undefined} value={draft[field.key]} onChange={e => updateField(field.key, e.target.value)} required={field.required} maxLength={field.type === "month" ? undefined : 300} />
                        )}
                      </label>
                    );
                  })}
                </div>
                {formError && <p role="alert" className="text-sm text-red-700">{formError}</p>}
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => { setDraft(null); setFormError(""); }}>Cancel</Button>
                  <Button type="submit">Save changes</Button>
                </div>
              </form>
            </Card>
          )}
          {data.length === 0 && !draft && <Card className="flex flex-col items-center gap-3 p-10 text-center">
            <span className="rounded-xl bg-blue-50 p-3 text-blue-600"><Icon size={28} /></span>
            <h2 className="font-semibold">No {config.title.toLowerCase()} added</h2>
            <p className="text-sm text-slate-500">{config.empty}</p>
            <Button variant="outline" leftIcon={<Plus />} onClick={() => openForm()}>Add {config.singular}</Button>
          </Card>}
          {data.map(item => (
            <Card key={item.id} className="space-y-3 p-5">
              <div className="flex items-start gap-3">
                <span className="rounded-lg bg-blue-50 p-3 text-blue-600"><Icon size={22} /></span>
                <div className="min-w-0 flex-1">
                  <h2 className="break-words font-semibold text-[#101d36]">{item.name}</h2>
                  <p className="break-words text-sm text-slate-600">{summary(section, item)}</p>
                  {dateSummary(section, item) && <p className="mt-1 text-xs text-slate-500">{dateSummary(section, item)}</p>}
                </div>
                <button type="button" className="rounded p-2 text-slate-500 hover:bg-slate-100" aria-label={"Edit " + item.name} onClick={() => openForm(item)}><Pencil size={16} /></button>
                <button type="button" className="rounded p-2 text-red-600 hover:bg-red-50" aria-label={"Delete " + item.name} onClick={() => setRemoving(item)}><Trash2 size={16} /></button>
              </div>
              {item.description && <p className="whitespace-pre-wrap break-words text-sm text-slate-600">{item.description}</p>}
              {item.credential && <p className="text-xs text-slate-500">Credential ID: {item.credential}</p>}
              {item.url && validLink(item.url) && <a href={item.url.includes("://") ? item.url : "https://" + item.url} target="_blank" rel="noopener noreferrer" className="break-all text-sm font-medium text-blue-700 underline">View {section === "certifications" ? "credential" : "project"}</a>}
            </Card>
          ))}
        </div>
        <aside className="space-y-4">
          <Card className="space-y-3 p-5">
            <h2 className="font-semibold">Overview</h2>
            <dl className="grid gap-3 text-sm">
              <div className="flex justify-between gap-2"><dt className="text-slate-500">Records added</dt><dd className="font-semibold">{data.length}</dd></div>
              {section === "experience" && <div className="flex justify-between gap-2"><dt className="text-slate-500">Total experience</dt><dd className="font-semibold">{Math.floor(months / 12)} yrs {months % 12} mos</dd></div>}
              {section === "skills" && <div className="flex justify-between gap-2"><dt className="text-slate-500">Advanced / expert</dt><dd className="font-semibold">{data.filter(item => ["Advanced", "Expert"].includes(item.level)).length}</dd></div>}
            </dl>
          </Card>
          <Card className="space-y-3 p-5 text-sm">
            <h2 className="font-semibold">My profile</h2>
            <Link href="/candidate/profile" className="block text-blue-700 hover:underline">Personal profile</Link>
            <Link href="/candidate/profile/skills" className="block text-blue-700 hover:underline">Skills</Link>
            <Link href="/candidate/profile/certifications" className="block text-blue-700 hover:underline">Certifications</Link>
            <Link href="/candidate/profile/projects" className="block text-blue-700 hover:underline">Projects & portfolio</Link>
          </Card>
          <p className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
            {section === "skills" ? "Skills are entered manually until the shared skill taxonomy is connected. " : ""}
            This is a frontend draft. Changes are saved in this browser tab only.
          </p>
        </aside>
      </div>
      <ConfirmDialog open={removing !== null} title="Remove record?" description={"Remove " + (removing?.name || "this record") + " from your draft?"} onClose={() => setRemoving(null)} onConfirm={removeRecord} confirmLabel="Remove" danger />
    </CandidateLayout>
  );
}
