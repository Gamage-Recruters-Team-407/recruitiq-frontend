"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { getStoredUser } from "@/features/auth/utils/session";
import { authService } from "@/features/auth/services/authService";
import { draftKey } from "@/features/candidate-profile/use-candidate-draft";
import { isRecordList, totalExperience, type RecordItem } from "@/features/candidate-profile/record-utils";
import styles from "@/app/candidate/candidate-interactions.module.css";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Info,
  Plus,
  Trash2,
  Save,
} from "lucide-react";

type Profile = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  workAuthorization: string;
  remotePreference: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
};

type Language = { name: string; level: string };
type Project = { name: string; description: string };

const initialProfile: Profile = {
  fullName: "", headline: "", email: "", phone: "", city: "", country: "",
  workAuthorization: "", remotePreference: "", linkedin: "", github: "", portfolio: "", summary: ""
};
const initialLanguages: Language[] = [];
const initialProjects: Project[] = [];

function ProfileField({
  label,
  value,
  onChange,
  required,
  type = "text",
  readOnly = false
}: {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  type?: string;
  readOnly?: boolean;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-800">
      <span>{label}{required && " *"}</span>
      <input
        className="min-h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 read-only:bg-slate-50 read-only:text-slate-600"
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        readOnly={readOnly}
      />
      {readOnly && <span className="text-xs font-normal text-slate-500">Managed by your sign-in account.</span>}
    </label>
  );
}

function ProfileSelect({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-800">
      <span>{label}</span>
      <span className="relative">
        <select
          className="min-h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm font-normal outline-none focus:border-blue-500"
          value={value}
          onChange={onChange}
        >
          <option value="">Select an option</option>
          {options.map(option => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-2 size-4 text-slate-500" />
      </span>
    </label>
  );
}

function SectionCard({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} tabIndex={id ? -1 : undefined} className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${id ? "scroll-mt-24" : ""} ${className}`}>
      {children}
    </section>
  );
}

const profileSections = [
  ["Personal & contact details", "personal-details"],
  ["Work preferences", "work-preferences"],
  ["Professional links", "professional-links"],
  ["Professional summary", "professional-summary"],
  ["Languages", "languages"],
  ["Key projects", "key-projects"],
] as const;

function scrollToProfileSection(hash: string) {
  const id = hash.replace(/^#/, "");
  if (!profileSections.some(([, sectionId]) => sectionId === id)) return;
  const section = document.getElementById(id);
  if (!section) return;
  section.focus({ preventScroll: true });
  section.scrollIntoView({
    block: "start",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

export default function CandidateProfilePage() {
  // The candidate access guard may mount the form after navigation completes.
  const profileFormRef = useCallback((node: HTMLFormElement | null) => {
    if (!node) return;
    const frame = requestAnimationFrame(() => scrollToProfileSection(window.location.hash));
    return () => cancelAnimationFrame(frame);
  }, []);

  function navigateToSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const hash = `#${id}`;
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    scrollToProfileSection(hash);
  }

  const [accountId, setAccountId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [experienceMonths, setExperienceMonths] = useState(0);
  const [form, setForm] = useState<Profile>(initialProfile);
  const [savedForm, setSavedForm] = useState<Profile>(initialProfile);

  const [relocate, setRelocate] = useState(false);
  const [savedRelocate, setSavedRelocate] = useState(false);

  const [languages, setLanguages] = useState<Language[]>(initialLanguages);
  const [projects, setProjects] = useState<Project[]>(initialProjects);

  const [savedLanguages, setSavedLanguages] = useState<Language[]>(initialLanguages);
  const [savedProjects, setSavedProjects] = useState<Project[]>(initialProjects);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "notice">("success");

  const [addingLanguage, setAddingLanguage] = useState(false);
  const [addingProject, setAddingProject] = useState(false);

  const [newLanguage, setNewLanguage] = useState("");
  const [newLevel, setNewLevel] = useState("Beginner");
  const [newProject, setNewProject] = useState("");
  const [newDescription, setNewDescription] = useState("");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(async () => {
      if (!active) return;
      try {
        const cached = getStoredUser();
        if (!cached?.isActive || cached.role !== "JOB_SEEKER") return;
        let account = cached;
        try {
          const current = await authService.getMe();
          if (current.id !== cached.id || !current.isActive || current.role !== "JOB_SEEKER") {
            if (active) { setMessage("Please sign in again to access this profile."); setMessageType("error"); }
            return;
          }
          account = current;
        } catch {
          if (active) { setMessage("Live account details unavailable; showing saved sign-in details."); setMessageType("notice"); }
        }
        if (!active || getStoredUser()?.id !== account.id) return;
        setAccountId(account.id);
        const raw = sessionStorage.getItem(draftKey("profile", account.id));
        const data = raw ? JSON.parse(raw) : {};
        const profile = { ...initialProfile };
        for (const key of Object.keys(initialProfile) as (keyof Profile)[]) {
          if (typeof data.form?.[key] === "string") profile[key] = data.form[key];
        }
        profile.fullName = account.name || profile.fullName;
        profile.email = account.email || profile.email;
        profile.phone = profile.phone || account.phone || "";
        setForm(profile);
        setSavedForm(profile);
        const validLanguages: Language[] = Array.isArray(data.languages)
          ? data.languages.filter((item: Language) => item && typeof item.name === "string" && typeof item.level === "string") : [];
        setLanguages(validLanguages);
        setSavedLanguages(validLanguages);
        const projectRaw = sessionStorage.getItem(draftKey("projects", account.id));
        const projectRecords: unknown = projectRaw ? JSON.parse(projectRaw) : [];
        const projectList = isRecordList(projectRecords) ? projectRecords.map(item => ({name: item.name || "", description: item.description || ""})) : [];
        setProjects(projectList);
        setSavedProjects(projectList);
        setRelocate(Boolean(data.relocate));
        setSavedRelocate(Boolean(data.relocate));
        const experienceRaw = sessionStorage.getItem(draftKey("experience", account.id));
        const experience: unknown = experienceRaw ? JSON.parse(experienceRaw) : [];
        if (isRecordList(experience)) {
          setExperienceMonths(totalExperience(experience, new Date().toISOString().slice(0, 7)));
        }
      } catch {
        if (active) {
          setMessage("Could not load saved profile information.");
          setMessageType("error");
        }
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  const setValue = (key: keyof Profile) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm(current => ({ ...current, [key]: event.target.value }));
      setMessage("");
    };

  const requiredFields: (keyof Profile)[] = [
    "fullName", "headline", "email", "phone", "city", "country", "summary"
  ];

  const completedFields = requiredFields.filter(
    key => form[key].trim().length > 0
  ).length;

  const completedItems =
    completedFields +
    Number(languages.length > 0) +
    Number(projects.length > 0);

  const percent = Math.round((completedItems / (requiredFields.length + 2)) * 100);
  const hasChanges = JSON.stringify([form, languages, projects, relocate]) !== JSON.stringify([savedForm, savedLanguages, savedProjects, savedRelocate]);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.fullName.trim() || !form.headline.trim() ||
        !form.email.trim() || !form.phone.trim() ||
        !form.city.trim() || !form.country.trim() || !form.summary.trim()) {
      setMessage("Please complete all required fields.");
      setMessageType("error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setMessage("Please enter a valid email address.");
      setMessageType("error");
      return;
    }

    if (!/^[+0-9\s()-]{7,20}$/.test(form.phone)) {
      setMessage("Please enter a valid phone number.");
      setMessageType("error");
      return;
    }

    try {
      const account = getStoredUser();
      if (!accountId || account?.id !== accountId || !account.isActive || account.role !== "JOB_SEEKER") throw new Error("Session changed");
      const key = draftKey("projects", accountId);
      const existingRaw = sessionStorage.getItem(key);
      const existing: unknown = existingRaw ? JSON.parse(existingRaw) : [];
      if (!isRecordList(existing)) throw new Error("Invalid project records");
      const nextProjects: RecordItem[] = projects.map(item => {
        const old = existing.find(record => record.name === item.name);
        return { ...old, id: old?.id || crypto.randomUUID(), name: item.name,
          role: old?.role || "", technologies: old?.technologies || "", start: old?.start || "",
          end: old?.end || "", url: old?.url || "", description: item.description };
      });
      sessionStorage.setItem(draftKey("profile", accountId), JSON.stringify({ form, languages, relocate }));
      sessionStorage.setItem(key, JSON.stringify(nextProjects));

      setSavedForm({ ...form });
      setSavedLanguages([...languages]);
      setSavedProjects([...projects]);
      setSavedRelocate(relocate);

      setMessage("Profile draft saved in this browser tab. Server integration is pending.");
      setMessageType("success");
    } catch {
      setMessage("Unable to save your profile. Please check browser storage.");
      setMessageType("error");
    }
  }

  function cancelChanges() {
    setForm({ ...savedForm });
    setLanguages([...savedLanguages]);
    setProjects([...savedProjects]);
    setRelocate(savedRelocate);
    setMessage("Unsaved changes have been cancelled.");
    setMessageType("success");
  }

  function addLanguage() {
    const name = newLanguage.trim();

    if (!name) return;

    if (languages.some(item => item.name.toLowerCase() === name.toLowerCase())) {
      setMessage("This language has already been added.");
      setMessageType("error");
      return;
    }

    setLanguages(current => [...current, { name, level: newLevel }]);
    setNewLanguage("");
    setNewLevel("Beginner");
    setAddingLanguage(false);
    setMessage("");
  }

  function removeLanguage(name: string) {
    setLanguages(current => current.filter(item => item.name !== name));
  }

  function addProject() {
    const name = newProject.trim();

    if (!name) return;
    if (projects.some(item => item.name.toLowerCase() === name.toLowerCase())) { setMessage("This project has already been added."); setMessageType("error"); return; }

    setProjects(current => [
      ...current,
      { name, description: newDescription.trim() || "No description added." }
    ]);

    setNewProject("");
    setNewDescription("");
    setAddingProject(false);
    setMessage("");
  }

  function removeProject(name: string) {
    setProjects(current => current.filter(item => item.name !== name));
  }

  if (loading || !accountId) {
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
      <div className="w-full space-y-4">

              <div className="mb-5 flex flex-wrap items-end justify-between gap-4 rounded-xl border border-border bg-linear-to-br from-surface via-surface to-primary/5 p-4 sm:p-6">
                <div>
                  <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    <Link href="/candidate/dashboard" className="font-medium text-blue-700 underline-offset-2 hover:underline">Candidate portal</Link>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">Personal profile</span>
                  </nav>
                  <h1 className="type-page-title mt-2">Personal profile</h1>
                  <p className="text-sm text-slate-500">
                    Your contact details, preferences and summary. Fields marked * are required.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span role="status" className={hasChanges ? "text-xs font-medium text-amber-700" : "text-xs text-slate-500"}>{hasChanges ? "Unsaved changes" : "No unsaved changes"}</span>
                  <button type="button" disabled={!hasChanges} onClick={cancelChanges} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium hover:bg-slate-50 disabled:opacity-50">
                    Cancel
                  </button>
                  <button type="submit" form="profile-form" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white hover:bg-blue-700">
                    <Save className="size-3" /> Save changes
                  </button>
                </div>
              </div>

              {message && (
                <p role={messageType === "error" ? "alert" : "status"} className={`mb-3 rounded-md border px-3 py-2 text-sm ${
                  messageType === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : messageType === "notice" ? "border-amber-200 bg-amber-50 text-amber-800" : "border-red-200 bg-red-50 text-red-800"
                }`}>
                  {message}
                </p>
              )}

              <form ref={profileFormRef} id="profile-form" onSubmit={save} className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_290px]">

                <div className="min-w-0 space-y-4">
                  <SectionCard id="personal-details">
                    <div className="mb-3 flex items-center gap-2.5">
                      <span className="grid size-9 place-items-center rounded-full bg-[#101d36] text-xs font-semibold text-white">
                        {form.fullName.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()}
                      </span>
                      <div>
                        <h2 className="text-sm font-bold">Personal &amp; contact details</h2>
                        <p className="text-xs text-slate-500">Manage your personal information</p>
                      </div>
                    </div>

                    <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                      <ProfileField label="Full name" required value={form.fullName} onChange={setValue("fullName")} />
                      <ProfileField label="Headline / target role" required value={form.headline} onChange={setValue("headline")} />
                      <ProfileField label="Email" required readOnly type="email" value={form.email} onChange={setValue("email")} />
                      <ProfileField label="Phone number" required type="tel" value={form.phone} onChange={setValue("phone")} />
                      <ProfileField label="City" required value={form.city} onChange={setValue("city")} />
                      <ProfileSelect label="Country" value={form.country} options={["Sri Lanka", "India", "Australia", "United Kingdom", "United States"]} onChange={setValue("country")} />
                    </div>
                  </SectionCard>

                  <SectionCard id="work-preferences">
                    <h2 className="mb-3 text-sm font-bold">Work preferences</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <ProfileSelect label="Work authorization" value={form.workAuthorization} options={["Citizen — no sponsorship needed", "Sponsorship needed", "Work permit"]} onChange={setValue("workAuthorization")} />
                      <ProfileSelect label="Remote work preference" value={form.remotePreference} options={["Hybrid", "Remote", "On-site"]} onChange={setValue("remotePreference")} />
                    </div>
                    <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-xs">
                      <input type="checkbox" checked={relocate} onChange={e => setRelocate(e.target.checked)} className="accent-blue-600" />
                      Open to relocation
                    </label>
                  </SectionCard>

                  <SectionCard id="professional-links">
                    <h2 className="mb-1 text-sm font-bold">Professional links</h2>
                    <p className="mb-3 text-xs text-slate-500">Optional</p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <ProfileField label="LinkedIn" value={form.linkedin} onChange={setValue("linkedin")} />
                      <ProfileField label="GitHub" value={form.github} onChange={setValue("github")} />
                      <ProfileField label="Portfolio" value={form.portfolio} onChange={setValue("portfolio")} />
                    </div>
                  </SectionCard>

                  <SectionCard id="professional-summary">
                    <h2 className="mb-1 text-sm font-bold">Professional summary *</h2>
                    <p className="mb-3 text-xs text-slate-500">Tell employers about your experience and strengths.</p>
                    {!form.summary && <p className="mb-2 rounded-md bg-purple-50 p-2 text-xs text-purple-700"><strong>Demo example:</strong> Software engineer interested in building accessible web applications. This sample is not saved to your profile.</p>}
                    <textarea
                      value={form.summary}
                      onChange={setValue("summary")}
                      maxLength={1000}
                      required
                      rows={4}
                      className="w-full resize-y rounded-md border border-slate-200 px-2.5 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                    <p className="mt-1 text-right text-xs text-slate-500">{form.summary.length} / 1000 characters</p>
                  </SectionCard>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <SectionCard id="languages">
                      <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-sm font-bold">Languages</h2>
                        {!addingLanguage && (
                          <button type="button" onClick={() => setAddingLanguage(true)} className="inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs font-semibold hover:bg-slate-50">
                            <Plus className="size-3.5" /> Add
                          </button>
                        )}
                      </div>

                      {languages.length === 0 && !addingLanguage && <p className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">No languages added yet. Add a language and your proficiency.</p>}
                      <ul className="space-y-2">
                        {languages.map(item => (
                          <li key={item.name} className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs last:border-0">
                            <span><strong>{item.name}</strong><span className="ml-2 text-slate-500">{item.level}</span></span>
                            <button type="button" onClick={() => removeLanguage(item.name)} aria-label={`Remove ${item.name}`} className="text-red-500 hover:text-red-700">
                              <Trash2 className="size-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>

                      {addingLanguage && (
                        <div className="mt-3 space-y-2">
                          <input autoFocus value={newLanguage} onChange={e => setNewLanguage(e.target.value)} placeholder="Language name" className="h-8 w-full rounded border px-2 text-xs" />
                          <select value={newLevel} onChange={e => setNewLevel(e.target.value)} className="h-8 w-full rounded border px-2 text-xs">
                            <option>Beginner</option>
                            <option>Intermediate</option>
                            <option>Professional</option>
                            <option>Native</option>
                          </select>
                          <div className="flex gap-2">
                            <button type="button" onClick={addLanguage} disabled={!newLanguage.trim()} className="rounded bg-blue-600 px-3 py-1.5 text-xs text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600">Add</button>
                            <button type="button" onClick={() => setAddingLanguage(false)} className="rounded border px-3 py-1.5 text-xs transition-colors hover:bg-slate-50">Cancel</button>
                          </div>
                        </div>
                      )}
                    </SectionCard>

                    <SectionCard id="key-projects">
                      <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-sm font-bold">Key projects</h2>
                        {!addingProject && (
                          <button type="button" onClick={() => setAddingProject(true)} className="inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs font-semibold hover:bg-slate-50">
                            <Plus className="size-3.5" /> Add
                          </button>
                        )}
                      </div>

                      {projects.length === 0 && !addingProject && <p className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">Showcase a project you have worked on.</p>}
                      <ul className="space-y-3">
                        {projects.map(item => (
                          <li key={item.name} className="border-b border-slate-100 pb-2 last:border-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold">{item.name}</p>
                              <button type="button" onClick={() => removeProject(item.name)} aria-label={`Remove ${item.name}`} className="shrink-0 text-red-500 hover:text-red-700">
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.description}</p>
                          </li>
                        ))}
                      </ul>

                      {addingProject && (
                        <div className="mt-3 space-y-2">
                          <input autoFocus value={newProject} onChange={e => setNewProject(e.target.value)} placeholder="Project name" className="h-8 w-full rounded border px-2 text-xs" />
                          <textarea value={newDescription} onChange={e => setNewDescription(e.target.value)} placeholder="Project description" rows={3} className="w-full rounded border px-2 py-1.5 text-xs" />
                          <div className="flex gap-2">
                            <button type="button" onClick={addProject} disabled={!newProject.trim()} className="rounded bg-blue-600 px-3 py-1.5 text-xs text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600">Add</button>
                            <button type="button" onClick={() => setAddingProject(false)} className="rounded border px-3 py-1.5 text-xs transition-colors hover:bg-slate-50">Cancel</button>
                          </div>
                        </div>
                      )}
                    </SectionCard>
                  </div>
                </div>

                <aside className="space-y-3">
                  <SectionCard>
                    <h2 className="mb-3 text-sm font-bold">Profile completeness</h2>
                    <div className="flex items-center gap-3">
                      <div
                        role="img"
                        aria-label={`Profile completeness: ${percent}%`}
                        className="grid size-12 shrink-0 place-items-center rounded-full p-[5px]"
                        style={{ background: `conic-gradient(#2563eb ${percent}%, #f1f5f9 0)` }}
                      >
                        <span className="grid size-full place-items-center rounded-full bg-white text-xs font-bold">
                          {percent}%
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-500">A complete profile helps AI match you more accurately.</p>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="dev07-progress-fill h-full rounded-full bg-blue-600" style={{ width: `${percent}%` }} />
                    </div>
                    <ul className="mt-3 space-y-1 text-xs text-amber-700">
                      {languages.length === 0 && <li><a href="#languages" onClick={event => navigateToSection(event, "languages")} className="flex items-center gap-1 rounded-md py-1"><AlertTriangle className="size-3.5 shrink-0" /> Add a language <span aria-hidden="true">→</span></a></li>}
                      {projects.length === 0 && <li><a href="#key-projects" onClick={event => navigateToSection(event, "key-projects")} className="flex items-center gap-1 rounded-md py-1"><AlertTriangle className="size-3.5 shrink-0" /> Add a project <span aria-hidden="true">→</span></a></li>}
                      {completedFields < requiredFields.length && <li><a href="#personal-details" onClick={event => navigateToSection(event, "personal-details")} className="flex items-center gap-1 rounded-md py-1"><AlertTriangle className="size-3.5 shrink-0" /> Complete required fields <span aria-hidden="true">→</span></a></li>}
                    </ul>
                  </SectionCard>

                  <SectionCard>
                    <h2 className="text-sm font-bold">Total experience</h2>
                    <p className="mt-1 text-lg font-bold text-[#101d36]">{Math.floor(experienceMonths / 12)} yrs {experienceMonths % 12} mos</p>
                    <p className="text-xs leading-relaxed text-slate-500">Calculated from work experience saved in this browser tab.</p>
                    <Link href="/candidate/profile/experience" className="mt-2 inline-block text-xs font-semibold text-blue-700 underline transition-colors hover:text-blue-900">View timeline</Link>
                  </SectionCard>

                  <SectionCard>
                    <h2 className="text-sm font-bold">Profile status</h2>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                      <Check className="size-3" /> Local profile draft
                    </span>
                    <dl className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Profile completion</dt><dd>{percent}%</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Languages</dt><dd>{languages.length}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-slate-500">Projects</dt><dd>{projects.length}</dd></div>
                    </dl>
                  </SectionCard>

                  <SectionCard>
                    <h2 className="mb-3 text-sm font-bold">On this page</h2>
                    <ul className="space-y-3 text-xs">
                      {profileSections.map(([label, id]) => (
                        <li key={id}>
                          <a href={`#${id}`} onClick={event => navigateToSection(event, id)} className="flex items-center gap-2 rounded-sm text-slate-700 hover:text-blue-700">
                            <span className="size-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />{label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </SectionCard>

                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">
                    <p className="flex gap-2">
                      <Info className="mt-0.5 size-3.5 shrink-0" />
                      Changes to your profile can improve your AI matching results. Your profile draft is stored in this browser tab only.
                    </p>
                  </div>
                </aside>
              </form>
            </div>
    </div>
  );
}
