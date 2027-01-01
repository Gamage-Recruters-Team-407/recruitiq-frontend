"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, BriefcaseBusiness, Sparkles, Award, FolderKanban, X, Search } from "lucide-react";
import { Button, Card, ConfirmDialog, Modal } from "@/components/ui";
import styles from "@/app/candidate/candidate-interactions.module.css";
import { useCandidateDraft } from "./use-candidate-draft";
import { isRecordList, totalExperience, experiencePeriods, monthIndex, validLink, validMonth, validDate, localDateString, dateAfter, formatRecordDate, type RecordItem } from "./record-utils";

type Section = "experience" | "skills" | "certifications" | "projects";
type Field = { key: string; label: string; required?: boolean; type?: string; options?: string[] };

const fields: Record<Section, Field[]> = {
  experience: [
    { key: "name", label: "Job title", required: true },
    { key: "company", label: "Company", required: true },
    { key: "location", label: "Location" },
    { key: "employment", label: "Employment type", options: ["Full-time", "Part-time", "Internship", "Contract", "Freelance", "Volunteer"] },
    { key: "start", label: "Start date", type: "date", required: true },
    { key: "end", label: "End date", type: "date", required: true },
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
    { key: "issued", label: "Issue date", type: "date", required: true },
    { key: "expires", label: "Expiry date (if applicable)", type: "date" },
    { key: "credential", label: "Credential ID" },
    { key: "url", label: "Credential URL" },
  ],
  projects: [
    { key: "name", label: "Project name", required: true },
    { key: "role", label: "Your role" },
    { key: "technologies", label: "Technologies used" },
    { key: "start", label: "Start date", type: "date" },
    { key: "end", label: "End date", type: "date" },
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

const demoRecords: Record<Section, {name: string; detail: string; description: string}[]> = {
  experience: [
    {name: "Senior Software Engineer", detail: "Example Labs · Jun 2024 – Present", description: "Build React and Node.js applications."},
    {name: "Software Engineering Intern", detail: "Example Studio · Jun 2020 – Jun 2021", description: "Supported development and testing."}
  ],
  skills: [
    {name:"React", detail:"Advanced · 4 years", description:"Sample evidence: web applications."},
    {name:"Node.js", detail:"Advanced · 4 years", description:"Sample evidence: REST APIs."},
    {name:"TypeScript", detail:"Intermediate · 2 years", description:"Sample evidence: frontend development."}
  ],
  certifications: [{name:"Cloud Developer Certification", detail:"Example Training · Aug 2025", description:"Sample credential only."}],
  projects: [{name:"E-commerce order tracking", detail:"React · Node.js · MongoDB", description:"Example project for tracking orders."}]
};

const demoExperienceTimeline: RecordItem[] = [
  { id: "demo-intern", name: "Software Engineering Intern", start: "2020-06", end: "2021-06", current: "false" },
  { id: "demo-engineer", name: "Senior Software Engineer", start: "2024-06", end: "", current: "true" },
];

function ExperienceTimeline({ records, currentMonth, demo }: { records: RecordItem[]; currentMonth: string; demo: boolean }) {
  const periods = experiencePeriods(demo ? demoExperienceTimeline : records, currentMonth);
  if (!periods.length) {
    return (
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-2.5 rounded-full bg-slate-100" aria-hidden="true"/>
        <p className="text-xs text-slate-500">Add employment dates to see your timeline.</p>
      </div>
    );
  }
  const first = periods[0].start;
  const last = monthIndex(currentMonth) + 1;
  const span = last - first;
  const firstYear = Math.floor(first / 12);
  const lastYear = Math.floor((last - 1) / 12);
  const yearStep = Math.max(1, Math.ceil((lastYear - firstYear) / 3));
  const ticks: { year: number; position: number }[] = [];
  for (let year = firstYear + yearStep; year <= lastYear; year += yearStep) {
    const position = (year * 12 - first) / span * 100;
    if (position > 18 && position < 82) ticks.push({ year, position });
  }
  const pastColors = ["bg-blue-300", "bg-blue-400", "bg-blue-500"];
  const dates = periods.map(({ item }) => item.name + ": " + dateSummary("experience", item)).join("; ");
  return (
    <div className="min-w-0 flex-1 space-y-2">
      {demo && <span className="inline-flex rounded-full bg-purple-50 px-2 py-1 text-[10px] font-semibold text-purple-700">Demo timeline · not counted in total</span>}
      <div role="img" aria-label={(demo ? "Demo " : "") + "Employment timeline. " + dates}>
        <div className="relative mb-1.5 h-4 text-[11px] font-medium text-slate-500" aria-hidden="true">
          <span className="absolute left-0">{firstYear}</span>
          {ticks.map(tick => <span key={tick.year} className="absolute hidden -translate-x-1/2 sm:block" style={{left: tick.position + "%"}}>{tick.year}</span>)}
          <span className="absolute right-0">Now</span>
        </div>
        <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-200" data-testid="experience-timeline">
          {periods.map(({ item, start, end }, index) => (
            <div key={item.id} title={item.name + " · " + dateSummary("experience", item)}
              className={"absolute inset-y-0 " + (item.current === "true" ? "bg-blue-700" : pastColors[index % pastColors.length])}
              style={{ left: (start - first) / span * 100 + "%", width: (end - start + 1) / span * 100 + "%" }}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm bg-blue-400"/>Previous roles</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm bg-blue-700"/>Current role</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm bg-slate-200"/>Gaps</span>
      </div>
      <p className="text-xs text-slate-500">Overlapping employment months are counted once.</p>
    </div>
  );
}

const inputClass = "min-h-11 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-normal outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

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
  if (section === "certifications") return [item.issued && "Issued " + formatRecordDate(item.issued), item.expires && "Expires " + formatRecordDate(item.expires)].filter(Boolean).join(" · ");
  if (section === "experience" || section === "projects") return [formatRecordDate(item.start || ""), item.current === "true" ? "Present" : formatRecordDate(item.end || "")].filter(Boolean).join(" – ");
  return "";
}

export default function RecordManager({ section }: { section: Section }) {
  const { user, data, loading, error, message, save, setMessage, setError, currentMonth } =
    useCandidateDraft<RecordItem[]>(section, [], isRecordList);
  const [showDemo, setShowDemo] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<RecordItem | null>(null);
  const [removing, setRemoving] = useState<RecordItem | null>(null);
  const [formError, setFormError] = useState("");
  const editPanel = section === "experience" && Boolean(draft?.id);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!editPanel) return;
    panelRef.current?.scrollIntoView({ block: "nearest" });
    panelRef.current?.focus({ preventScroll: true });
  }, [editPanel]);
  const config = details[section];
  const Icon = config.icon;
  const months = section === "experience" ? totalExperience(data, currentMonth) : 0;
  const visibleRecords = data.filter(item => fields[section].some(field =>
    (item[field.key] || "").toLowerCase().includes(query.trim().toLowerCase())
  ));

  function openForm(item?: RecordItem) {
    setDraft(item ? { ...blankRecord(section), ...item } : blankRecord(section));
    setFormError("");
    setError("");
    setMessage("");
  }

  function closeForm() {
    setDraft(null);
    setFormError("");
    setError("");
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
      if (field.type === "date" && next[field.key] && !validDate(next[field.key])) {
        const previous = data.find(item => item.id === draft.id);
        if (!previous || previous[field.key] !== next[field.key] || !validMonth(next[field.key])) {
          return setFormError("Please enter a valid date.");
        }
      }
    }
    const today = localDateString();
    if ((next.start && dateAfter(next.start, today)) || (next.issued && dateAfter(next.issued, today)) ||
        (next.end && section === "experience" && dateAfter(next.end, today))) return setFormError("Employment and issue dates cannot be in the future.");
    if (next.start && next.end && dateAfter(next.start, next.end)) return setFormError("End date cannot be before start date.");
    if (next.issued && next.expires && dateAfter(next.issued, next.expires)) return setFormError("Expiry date cannot be before issue date.");
    if (next.url && !validLink(next.url)) return setFormError("Please enter a valid website URL.");
    if (section === "skills") {
      if (!/^\d+(\.\d+)?$/.test(next.years) || Number(next.years) > 80) return setFormError("Enter a valid number of years (0–80).");
      if (data.some(item => item.id !== next.id && item.name.toLowerCase() === next.name.toLowerCase())) return setFormError("This skill has already been added.");
    }
    if (next.url && !next.url.includes("://")) next.url = "https://" + next.url;
    const editing = Boolean(next.id);
    if (!editing) next.id = crypto.randomUUID();
    const records = editing ? data.map(item => item.id === next.id ? next : item) : [...data, next];
    if (save(records, editing ? "Changes saved in this browser tab." : "Record added in this browser tab.")) { setDraft(null); setQuery(""); }
  }

  function removeRecord() {
    if (removing && save(data.filter(item => item.id !== removing.id), "Record removed.")) {
      if (draft?.id === removing.id) setDraft(null);
      setRemoving(null);
    }
  }

  const recordForm = draft ? (
              <form className={editPanel ? "space-y-4" : "flex min-h-0 flex-col"} onSubmit={submit}>
                <div className={editPanel ? "space-y-4" : "min-h-0 space-y-3 overflow-y-auto overscroll-contain px-1 pb-1 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]"}>
                <div className={editPanel ? "grid gap-3" : "grid gap-3 sm:grid-cols-2"}>
                  {fields[section].map(field => {
                    if (field.key === "end" && section === "experience" && draft.current === "true") return null;
                    if (field.type === "checkbox") return (
                      <label key={field.key} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={draft[field.key] === "true"} onChange={e => updateField(field.key, String(e.target.checked))} className="size-4 accent-blue-600" />{field.label}
                      </label>
                    );
                    if (field.type === "date") {
                      const legacyMonth = validMonth(draft[field.key] || "");
                      const pastOnly = (field.key === "start" || field.key === "issued" || (field.key === "end" && section === "experience"));
                      const afterStart = field.key === "end" ? draft.start : field.key === "expires" ? draft.issued : "";
                      return (
                        <div key={field.key} className="min-w-0 space-y-1">
                          <label className="grid gap-1 text-sm font-medium">
                            <span>{field.label}{field.required && <span aria-hidden="true" className="text-red-600"> *</span>}</span>
                            <input
                              className={inputClass + " min-w-0"}
                              type="date"
                              value={legacyMonth ? "" : draft[field.key]}
                              onChange={e => updateField(field.key, e.target.value)}
                              required={field.required && !legacyMonth}
                              min={validDate(afterStart || "") ? afterStart : undefined}
                              max={pastOnly ? localDateString() : undefined}
                            />
                          </label>
                          {legacyMonth && (
                            <div className="text-xs leading-relaxed text-slate-500">
                              Previously saved: {formatRecordDate(draft[field.key])} (day not recorded). Choose a date to update.
                              {!field.required && <button type="button" className="ml-2 font-semibold text-blue-700 hover:underline" onClick={() => updateField(field.key, "")}>Clear date</button>}
                            </div>
                          )}
                        </div>
                      );
                    }
                    return (
                      <label key={field.key} className={"grid gap-1 text-sm font-medium " + (!editPanel && (field.type === "textarea" || (section === "projects" && ["technologies", "url"].includes(field.key))) ? "sm:col-span-2" : "")}>
                        <span>{field.label}{field.required && <span aria-hidden="true" className="text-red-600"> *</span>}</span>
                        {field.options ? (
                          <select className={inputClass} value={draft[field.key]} onChange={e => updateField(field.key, e.target.value)} required={field.required}>
                            {field.options.map(option => <option key={option}>{option}</option>)}
                          </select>
                        ) : field.type === "textarea" ? (
                          <textarea className={inputClass} rows={editPanel ? 4 : 3} value={draft[field.key]} onChange={e => updateField(field.key, e.target.value)} maxLength={2000} required={field.required} />
                        ) : (
                          <input className={inputClass} type={field.type || "text"} inputMode={field.key === "years" ? "decimal" : undefined} value={draft[field.key]} onChange={e => updateField(field.key, e.target.value)} required={field.required} maxLength={300} />
                        )}
                      </label>
                    );
                  })}
                </div>
                {(formError || error) && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError || error}</p>}
                <p className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">Required fields are marked *. Saved records stay in this browser tab.</p>
                </div>
                <div className={"flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-100 pt-3 " + (editPanel ? "" : "mt-3")}>
                  <Button variant="outline" onClick={closeForm}>Cancel</Button>
                  <Button type="submit">{draft.id ? "Save changes" : "Add " + config.singular}</Button>
                </div>
              </form>
  ) : null;

  if (loading || !user || user.role !== "JOB_SEEKER" || !user.isActive) {
    return (
      <div className={`mx-auto w-full max-w-7xl px-4 py-4 md:px-8 ${styles.content}`}>
        {loading ? (
          <p role="status">Loading...</p>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="mb-3 font-medium">Please sign in as a candidate.</p>
            <Link href="/login" className="text-sm font-semibold text-blue-700">Sign in</Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`mx-auto w-full max-w-7xl px-4 py-4 md:px-8 ${styles.content}`}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 rounded-xl border border-border bg-linear-to-br from-surface via-surface to-primary/5 p-4 sm:p-6">
        <div>
          <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    <Link href="/candidate/dashboard" className="font-medium text-blue-700 underline-offset-2 hover:underline">Candidate portal</Link>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">{config.title}</span>
                  </nav>
          <h1 className="type-page-title mt-2">{config.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{config.subtitle}</p>
        </div>
        <Button leftIcon={<Plus />} onClick={() => openForm()} disabled={draft !== null}>Add {config.singular}</Button>
      </div>
      {error && !draft && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="mb-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      {section === "experience" && (
        <Card className="mb-4 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="shrink-0 sm:w-48">
            <p className="text-xs font-medium text-slate-500">Total experience (browser draft)</p>
            <p className="mt-1 text-xl font-bold">{Math.floor(months / 12)} yrs {months % 12} mos</p>
          </div>
          <ExperienceTimeline records={data} currentMonth={currentMonth} demo={data.length === 0 && showDemo} />
        </Card>
      )}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-4">
          {data.length > 0 && <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <div className="relative min-w-0 flex-1">
              <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true"/>
              <input type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label={"Search " + config.title.toLowerCase()} placeholder={"Search " + config.title.toLowerCase()} className={inputClass + " pl-10"}/>
            </div>
            <span role="status" className="text-xs font-medium text-slate-600">{visibleRecords.length} of {data.length} records</span>
          </div>}
          {data.length > 0 && visibleRecords.length === 0 && <Card className="space-y-3 p-6 text-center"><h2 className="font-semibold">No matching records</h2><p className="text-sm text-slate-500">Try another search term.</p><Button variant="outline" onClick={() => setQuery("")}>Clear search</Button></Card>}
          {data.length === 0 && showDemo && (
            <Card className="space-y-3 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">Sample {config.title.toLowerCase()} · Demo</h2>
                <button type="button" onClick={() => setShowDemo(false)} className="text-xs font-semibold text-blue-700 hover:underline">Hide demo</button>
              </div>
              <p className="text-xs text-slate-500">Examples only. They are not saved records and do not count toward your profile.</p>
              {demoRecords[section].map(item => (
                <div key={item.name} className="flex gap-3 rounded-xl border border-slate-200 p-4">
                  <span className="h-fit rounded-lg bg-blue-50 p-3 text-blue-600"><Icon size={20} /></span>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{item.name} <span className="ml-1 rounded-full bg-purple-50 px-2 py-1 text-[10px] text-purple-700">Demo</span></p>
                    <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
                    <p className="mt-2 text-sm text-slate-600">{item.description}</p>
                  </div>
                </div>
              ))}
            </Card>
          )}
          {data.length === 0 && <Card className="flex flex-col items-center gap-3 p-6 text-center sm:p-10">
            <span className="rounded-xl bg-blue-50 p-3 text-blue-600"><Icon size={28} /></span>
            <h2 className="font-semibold">{section === "experience" ? "No work experience added yet" : section === "skills" ? "No skills added yet" : section === "certifications" ? "No certifications or licenses added yet" : "No projects added yet"}</h2>
            <p className="text-sm text-slate-500">{config.empty}</p>
            <Button variant="outline" leftIcon={<Plus />} onClick={() => openForm()} disabled={draft !== null}>Add {config.singular}</Button>
            {!showDemo && <button type="button" className="min-h-9 text-xs font-semibold text-blue-700 hover:underline" onClick={() => setShowDemo(true)}>Show demo examples</button>}
          </Card>}
          {visibleRecords.map(item => (
            <Card key={item.id} className={`dev07-action-card space-y-3 p-5 shadow-sm ${editPanel && draft?.id === item.id ? "border-blue-400 ring-1 ring-blue-100" : ""}`}>
              <div className="flex flex-wrap items-start gap-2 sm:flex-nowrap sm:gap-3">
                <span className="shrink-0 rounded-lg bg-blue-50 p-3 text-blue-600"><Icon size={22} /></span>
                <div className="min-w-[8rem] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="break-words font-semibold text-[#101d36]">{item.name}</h2>
                    {section === "experience" && item.current === "true" && <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">Current role</span>}
                    {section === "skills" && item.level && <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">{item.level}</span>}
                    {section === "certifications" && validDate(item.expires || "") && <span className={"rounded-full px-2 py-1 text-xs font-medium " + (dateAfter(localDateString(), item.expires) ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700")}>{dateAfter(localDateString(), item.expires) ? "Expired" : "Not expired"}</span>}
                  </div>
                  <p className="break-words text-sm text-slate-600">{summary(section, item)}</p>
                  {dateSummary(section, item) && <p className="mt-1 text-xs text-slate-500">{dateSummary(section, item)}</p>}
                </div>
                <button type="button" className="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-40" disabled={draft !== null} title="Edit record" aria-label={"Edit " + item.name} onClick={() => openForm(item)}><Pencil size={16} /></button>
                <button type="button" className="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-800 disabled:opacity-40" disabled={draft !== null} title="Delete record" aria-label={"Delete " + item.name} onClick={() => setRemoving(item)}><Trash2 size={16} /></button>
              </div>
              {item.description && <p className="whitespace-pre-wrap break-words text-sm text-slate-600">{item.description}</p>}
              {item.credential && <p className="text-xs text-slate-500">Credential ID: {item.credential}</p>}
              {item.url && validLink(item.url) && <a href={item.url.includes("://") ? item.url : "https://" + item.url} target="_blank" rel="noopener noreferrer" className="break-all text-sm font-medium text-blue-700 underline transition-colors hover:text-blue-900">View {section === "certifications" ? "credential" : "project"}</a>}
            </Card>
          ))}
        </div>
        <aside className={editPanel ? "order-first space-y-4 xl:order-none" : "space-y-4"}>
          {editPanel && (
            <div ref={panelRef} tabIndex={-1} className="rounded-xl border border-blue-200 bg-white p-4 shadow-sm outline-none">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2"><span className="rounded-lg bg-blue-50 p-2 text-blue-600"><Pencil size={16}/></span><h2 className="font-semibold">Edit experience</h2></div>
                <Button variant="ghost" size="sm" onClick={closeForm} aria-label="Close edit panel"><X size={16}/></Button>
              </div>
              {recordForm}
            </div>
          )}
          <Card className="space-y-3 p-5 shadow-sm">
            <h2 className="font-semibold">Overview</h2>
            <dl className="grid gap-3 text-sm">
              <div className="flex justify-between gap-2"><dt className="text-slate-500">Records added</dt><dd className="font-semibold">{data.length}</dd></div>
              {section === "experience" && <div className="flex justify-between gap-2"><dt className="text-slate-500">Total experience</dt><dd className="font-semibold">{Math.floor(months / 12)} yrs {months % 12} mos</dd></div>}
              {section === "skills" && <div className="flex justify-between gap-2"><dt className="text-slate-500">Advanced / expert</dt><dd className="font-semibold">{data.filter(item => ["Advanced", "Expert"].includes(item.level)).length}</dd></div>}
            </dl>
          </Card>
          <Card className="space-y-3 p-5 text-sm">
            <h2 className="font-semibold">My profile</h2>
            <Link href="/candidate/profile" className="block rounded-md px-2 py-1 text-blue-700 transition-colors hover:bg-blue-50 hover:underline">Personal profile</Link>
            <Link href="/candidate/profile/skills" className="block rounded-md px-2 py-1 text-blue-700 transition-colors hover:bg-blue-50 hover:underline">Skills</Link>
            <Link href="/candidate/profile/certifications" className="block rounded-md px-2 py-1 text-blue-700 transition-colors hover:bg-blue-50 hover:underline">Certifications</Link>
            <Link href="/candidate/profile/projects" className="block rounded-md px-2 py-1 text-blue-700 transition-colors hover:bg-blue-50 hover:underline">Projects & portfolio</Link>
          </Card>
          <p className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
            {section === "skills" ? "Skills are entered manually until the shared skill taxonomy is connected. " : ""}
            This is a frontend draft. Changes are saved in this browser tab only.
          </p>
        </aside>
      </div>
      <Modal
        open={Boolean(draft) && !editPanel}
        onClose={closeForm}
        title={<span className="flex items-center gap-3"><span className="rounded-lg bg-blue-50 p-2 text-blue-600">{draft?.id ? <Pencil size={18}/> : <Plus size={18}/>}</span>{draft?.id ? "Edit" : "Add"} {config.singular}</span>}
        description={draft?.id ? "Update the details of your saved record." : config.empty}
        size={section === "skills" ? "md" : "lg"}
        className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden border border-slate-200 p-4 sm:p-5 [&>div:first-child]:shrink-0 [&>p]:shrink-0 [&>div:last-child]:flex [&>div:last-child]:min-h-0 [&>div:last-child]:flex-col"
      >
        {recordForm}
      </Modal>
      <ConfirmDialog open={removing !== null} title="Remove record?" description={"Remove " + (removing?.name || "this record") + " from your draft?"} onClose={() => setRemoving(null)} onConfirm={removeRecord} confirmLabel="Remove" danger />
    </div>
  );
}
