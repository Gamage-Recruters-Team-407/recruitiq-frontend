"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { CandidateLayout } from "@/app/candidate/CandidateLayout";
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

const STORAGE_KEY = "dev07-candidate-profile";

const initialProfile: Profile = {
  fullName: "Demo Candidate",
  headline: "Software Engineer",
  email: "candidate@example.com",
  phone: "+94 77 123 4567",
  city: "Colombo",
  country: "Sri Lanka",
  workAuthorization: "Citizen — no sponsorship needed",
  remotePreference: "Hybrid",
  linkedin: "",
  github: "",
  portfolio: "",
  summary: "Software engineering graduate interested in developing innovative software solutions."
};

const initialLanguages: Language[] = [
  { name: "Sinhala", level: "Native" },
  { name: "English", level: "Professional" }
];

const initialProjects: Project[] = [
  {
    name: "RecruitIQ",
    description: "Candidate recruitment and profile management platform."
  }
];

function ProfileField({
  label,
  value,
  onChange,
  required,
  type = "text"
}: {
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-800">
      <span>{label}{required && " *"}</span>
      <input
        className="h-9 min-w-0 rounded-md border border-slate-200 bg-white px-2 text-sm font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        type={type}
        value={value}
        onChange={onChange}
        required={required}
      />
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
    <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-800">
      <span>{label}</span>
      <span className="relative">
        <select
          className="h-9 w-full appearance-none rounded-md border border-slate-200 bg-white px-2 pr-7 text-sm font-normal outline-none focus:border-blue-500"
          value={value}
          onChange={onChange}
        >
          {options.map(option => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-2 size-4 text-slate-500" />
      </span>
    </label>
  );
}

function SectionCard({
  children,
  className = ""
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-4 ${className}`}>
      {children}
    </section>
  );
}

export default function CandidateProfilePage() {
  const [form, setForm] = useState<Profile>(initialProfile);
  const [savedForm, setSavedForm] = useState<Profile>(initialProfile);

  const [relocate, setRelocate] = useState(true);
  const [savedRelocate, setSavedRelocate] = useState(true);

  const [languages, setLanguages] = useState<Language[]>(initialLanguages);
  const [projects, setProjects] = useState<Project[]>(initialProjects);

  const [savedLanguages, setSavedLanguages] = useState<Language[]>(initialLanguages);
  const [savedProjects, setSavedProjects] = useState<Project[]>(initialProjects);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const [addingLanguage, setAddingLanguage] = useState(false);
  const [addingProject, setAddingProject] = useState(false);

  const [newLanguage, setNewLanguage] = useState("");
  const [newLevel, setNewLevel] = useState("Beginner");
  const [newProject, setNewProject] = useState("");
  const [newDescription, setNewDescription] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return;

      const data = JSON.parse(stored);

      if (data.form) {
        setForm(data.form);
        setSavedForm(data.form);
      }

      if (Array.isArray(data.languages)) {
        setLanguages(data.languages);
        setSavedLanguages(data.languages);
      }

      if (Array.isArray(data.projects)) {
        setProjects(data.projects);
        setSavedProjects(data.projects);
      }

      if (typeof data.relocate === "boolean") {
        setRelocate(data.relocate);
        setSavedRelocate(data.relocate);
      }
    } catch {
      setMessage("Could not load saved profile information.");
      setMessageType("error");
    }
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

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.fullName.trim() || !form.headline.trim() ||
        !form.email.trim() || !form.phone.trim() ||
        !form.city.trim() || !form.summary.trim()) {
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
      const data = { form, languages, projects, relocate };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

      setSavedForm({ ...form });
      setSavedLanguages([...languages]);
      setSavedProjects([...projects]);
      setSavedRelocate(relocate);

      setMessage("Your profile has been saved successfully on this browser.");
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

  return (
    <CandidateLayout>
      <div className="mx-auto max-w-[1240px]">

              <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="mb-1 text-xs text-slate-500">Candidate portal / Personal profile</p>
                  <h1 className="text-2xl font-bold text-[#101d36]">Personal profile</h1>
                  <p className="text-sm text-slate-500">
                    Your contact details, preferences and summary. Fields marked * are required.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button type="button" onClick={cancelChanges} className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium hover:bg-slate-50">
                    Cancel
                  </button>
                  <button type="submit" form="profile-form" className="inline-flex h-9 items-center gap-1.5 rounded-md bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700">
                    <Save className="size-3" /> Save changes
                  </button>
                </div>
              </div>

              {message && (
                <p role="status" className={`mb-3 rounded-md border px-3 py-2 text-sm ${
                  messageType === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}>
                  {message}
                </p>
              )}

              <form id="profile-form" onSubmit={save} className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_290px]">

                <div className="space-y-3">
                  <SectionCard>
                    <div className="mb-3 flex items-center gap-2.5">
                      <span className="grid size-9 place-items-center rounded-full bg-[#101d36] text-xs font-semibold text-white">
                        {form.fullName.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()}
                      </span>
                      <div>
                        <h2 className="text-sm font-bold">Personal &amp; contact details</h2>
                        <p className="text-xs text-slate-500">Manage your personal information</p>
                      </div>
                    </div>

                    <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2">
                      <ProfileField label="Full name" required value={form.fullName} onChange={setValue("fullName")} />
                      <ProfileField label="Headline / target role" required value={form.headline} onChange={setValue("headline")} />
                      <ProfileField label="Email" required type="email" value={form.email} onChange={setValue("email")} />
                      <ProfileField label="Phone number" required type="tel" value={form.phone} onChange={setValue("phone")} />
                      <ProfileField label="City" required value={form.city} onChange={setValue("city")} />
                      <ProfileSelect label="Country" value={form.country} options={["Sri Lanka", "India", "Australia", "United Kingdom", "United States"]} onChange={setValue("country")} />
                    </div>
                  </SectionCard>

                  <SectionCard>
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

                  <SectionCard>
                    <h2 className="mb-1 text-sm font-bold">Professional links</h2>
                    <p className="mb-3 text-xs text-slate-500">Optional</p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <ProfileField label="LinkedIn" value={form.linkedin} onChange={setValue("linkedin")} />
                      <ProfileField label="GitHub" value={form.github} onChange={setValue("github")} />
                      <ProfileField label="Portfolio" value={form.portfolio} onChange={setValue("portfolio")} />
                    </div>
                  </SectionCard>

                  <SectionCard>
                    <h2 className="mb-1 text-sm font-bold">Professional summary *</h2>
                    <p className="mb-3 text-xs text-slate-500">Tell employers about your experience and strengths.</p>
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
                    <SectionCard>
                      <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-sm font-bold">Languages</h2>
                        {!addingLanguage && (
                          <button type="button" onClick={() => setAddingLanguage(true)} className="inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs font-semibold hover:bg-slate-50">
                            <Plus className="size-3.5" /> Add
                          </button>
                        )}
                      </div>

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
                            <button type="button" onClick={addLanguage} disabled={!newLanguage.trim()} className="rounded bg-blue-600 px-3 py-1.5 text-xs text-white disabled:opacity-50">Add</button>
                            <button type="button" onClick={() => setAddingLanguage(false)} className="rounded border px-3 py-1.5 text-xs">Cancel</button>
                          </div>
                        </div>
                      )}
                    </SectionCard>

                    <SectionCard>
                      <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-sm font-bold">Key projects</h2>
                        {!addingProject && (
                          <button type="button" onClick={() => setAddingProject(true)} className="inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs font-semibold hover:bg-slate-50">
                            <Plus className="size-3.5" /> Add
                          </button>
                        )}
                      </div>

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
                            <button type="button" onClick={addProject} disabled={!newProject.trim()} className="rounded bg-blue-600 px-3 py-1.5 text-xs text-white disabled:opacity-50">Add</button>
                            <button type="button" onClick={() => setAddingProject(false)} className="rounded border px-3 py-1.5 text-xs">Cancel</button>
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
                      <div className="grid size-12 place-items-center rounded-full border-[5px] border-slate-100 border-t-blue-600 text-xs font-bold">
                        {percent}%
                      </div>
                      <p className="text-xs leading-relaxed text-slate-500">A complete profile helps AI match you more accurately.</p>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${percent}%` }} />
                    </div>
                    <ul className="mt-3 space-y-1 text-xs text-amber-700">
                      {languages.length === 0 && <li className="flex gap-1"><AlertTriangle className="size-3" /> Add a language</li>}
                      {projects.length === 0 && <li className="flex gap-1"><AlertTriangle className="size-3" /> Add a project</li>}
                      {completedFields < requiredFields.length && <li className="flex gap-1"><AlertTriangle className="size-3" /> Complete required fields</li>}
                    </ul>
                  </SectionCard>

                  <SectionCard>
                    <h2 className="text-sm font-bold">Total experience</h2>
                    <p className="mt-1 text-lg font-bold text-[#101d36]">Not calculated</p>
                    <p className="text-xs leading-relaxed text-slate-500">Your total experience will be calculated from your work history.</p>
                    <Link href="/candidate/profile/experience" className="mt-2 inline-block text-xs font-semibold text-blue-700 underline">View timeline</Link>
                  </SectionCard>

                  <SectionCard>
                    <h2 className="text-sm font-bold">Profile status</h2>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                      <Check className="size-3" /> Profile available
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
                      {["Personal & contact details", "Work preferences", "Professional links", "Professional summary", "Languages", "Key projects"].map(section => (
                        <li key={section} className="flex items-center gap-2">
                          <Check className="size-3 text-emerald-600" />{section}
                        </li>
                      ))}
                    </ul>
                  </SectionCard>

                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">
                    <p className="flex gap-2">
                      <Info className="mt-0.5 size-3.5 shrink-0" />
                      Changes to your profile can improve your AI matching results. Your saved information is currently stored in this browser.
                    </p>
                  </div>
                </aside>
              </form>
            </div>
    </CandidateLayout>
  );
}
