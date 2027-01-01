"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check, Circle, FileText, Pencil, ShieldCheck, Sparkles, Upload } from "lucide-react";
import { Button, Card, Input, Modal } from "@/components/ui";
import styles from "@/app/candidate/candidate-interactions.module.css";
import type { AuthUser } from "@/features/auth/types";
import { getStoredUser, getStoredAccessToken } from "@/features/auth/utils/session";
import { draftKey } from "@/features/candidate-profile/use-candidate-draft";
import { isRecordList, type RecordItem } from "@/features/candidate-profile/record-utils";

type Cv = { id: string; versionName: string; isPrimary: boolean; parsingStatus: string };
type ProfileDraft = { form?: Record<string, unknown>; languages?: unknown[] };
type QuickProfile = {
  headline: string; phone: string; city: string; country: string; summary: string;
  linkedin: string; github: string; portfolio: string; workAuthorization: string; remotePreference: string;
};
type Snapshot = { profile: ProfileDraft; records: Record<string, RecordItem[]>; localPrivacy: boolean | null };

const emptyQuickProfile: QuickProfile = { headline: "", phone: "", city: "", country: "", summary: "", linkedin: "", github: "", portfolio: "", workAuthorization: "", remotePreference: "" };
const emptySnapshot: Snapshot = { profile: {}, records: {}, localPrivacy: null };
const demoSkills = [
  { id: "demo-1", name: "React", level: "Advanced" },
  { id: "demo-2", name: "Node.js", level: "Advanced" },
  { id: "demo-3", name: "TypeScript", level: "Intermediate" },
  { id: "demo-4", name: "PostgreSQL", level: "Intermediate" },
];
const demoApplications = [
  { title: "Frontend Engineer", status: "Under review" },
  { title: "Full-Stack Developer", status: "Interview" },
  { title: "Software Engineer", status: "Submitted" },
];
const statusLabels: Record<string, string> = {
  QUEUED: "Queued", PROCESSING: "Processing", PENDING_REVIEW: "Pending review",
  PARTIAL: "Needs review", VERIFIED: "Verified", FAILED: "Parsing failed",
};
const stageIndex: Record<string, number> = { QUEUED: 0, PROCESSING: 1, PENDING_REVIEW: 2, PARTIAL: 2, VERIFIED: 3 };
const steps = ["Queued", "Processing", "Pending review", "Verified"];
const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700";
const outlineButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:border-blue-300";
const actionLink = "text-sm font-semibold text-blue-700 hover:underline";
const panel = "rounded-xl p-4 shadow-sm sm:p-5";
const summaryPanel = panel + " flex min-w-0 flex-col gap-3";
const summaryHeading = "flex min-h-6 items-center justify-between gap-2 text-xs font-semibold text-slate-500";
const summaryValue = "flex min-h-8 items-center gap-2 text-sm font-semibold";
const summaryDescription = "text-xs leading-relaxed text-slate-500";
const listPanel = panel + " flex min-w-0 flex-col";
const listHeading = "mb-4 flex min-h-6 items-center justify-between gap-2";
const listRow = "flex min-h-11 items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm";
const listBadge = "shrink-0 rounded-full bg-blue-100/60 px-2 py-1 text-[11px] font-medium leading-tight text-blue-700";
const listFooter = "mt-auto border-t border-slate-100 pt-3";
const quickInputClass = "min-h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-normal outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function DemoBadge() {
  return <span className="rounded-full bg-purple-50 px-2 py-1 text-[10px] font-semibold text-purple-700">Demo</span>;
}

function stored(section: string, userId: string): unknown {
  try {
    const value = sessionStorage.getItem(draftKey(section, userId));
    return value ? JSON.parse(value) : null;
  } catch { return null; }
}

function loadSnapshot(userId: string): Snapshot {
  const rawProfile = stored("profile", userId);
  const profile: ProfileDraft = rawProfile && typeof rawProfile === "object" ? rawProfile as ProfileDraft : {};
  const records: Record<string, RecordItem[]> = {};
  for (const section of ["education", "experience", "skills", "certifications", "projects"]) {
    const value = stored(section, userId);
    records[section] = isRecordList(value) ? value : [];
  }
  const privacy = stored("privacy", userId);
  const localPrivacy = privacy && typeof privacy === "object" && "talentPool" in privacy &&
    typeof privacy.talentPool === "boolean" ? privacy.talentPool : null;
  return { profile, records, localPrivacy };
}

export default function CandidateDashboardPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [snapshot, setSnapshot] = useState<Snapshot>(emptySnapshot);
  const [showDemo, setShowDemo] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [quickProfile, setQuickProfile] = useState<QuickProfile>(emptyQuickProfile);
  const [quickRelocate, setQuickRelocate] = useState(false);
  const [quickError, setQuickError] = useState("");
  const [quickMessage, setQuickMessage] = useState("");
  const [primaryCv, setPrimaryCv] = useState<Cv | null>(null);
  const [cvState, setCvState] = useState<"loading" | "live" | "unavailable">("loading");

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function load() {
      try {
        const account = getStoredUser();
        if (!active) return;
        setUser(account);
        setLoading(false);
        if (!account || !account.isActive || account.role !== "JOB_SEEKER") {
          setCvState("unavailable");
          return;
        }
        setSnapshot(loadSnapshot(account.id));
        const token = getStoredAccessToken();
        if (!token) { setCvState("unavailable"); return; }
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
        const response = await fetch(baseUrl.replace(/\/$/, "") + "/cv", {
          headers: { Authorization: "Bearer " + token }, signal: controller.signal
        });
        if (!response.ok) throw new Error("CV service unavailable");
        const body = await response.json();
        if (!Array.isArray(body.data?.items)) throw new Error("Invalid CV response");
        const items = body.data.items as Cv[];
        if (active) {
          setPrimaryCv(items.find(item => item.isPrimary) || null);
          setCvState("live");
        }
      } catch {
        if (active) setCvState("unavailable");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; controller.abort(); };
  }, []);

  function openProfileEditor() {
    if (!user) return;
    const raw = stored("profile", user.id);
    const draft = raw && typeof raw === "object" ? raw as ProfileDraft & { relocate?: boolean } : {};
    const saved = draft.form || {};
    setQuickRelocate(Boolean(draft.relocate));
    const next = { ...emptyQuickProfile };
    for (const key of Object.keys(next) as (keyof QuickProfile)[]) {
      if (typeof saved[key] === "string") next[key] = saved[key] as string;
    }
    next.phone = next.phone || user.phone || "";
    setQuickProfile(next);
    setQuickError("");
    setQuickMessage("");
    setEditOpen(true);
  }

  function updateQuickProfile(key: keyof QuickProfile, value: string) {
    setQuickProfile(previous => ({ ...previous, [key]: value }));
    setQuickError("");
  }

  function closeProfileEditor() {
    setEditOpen(false);
    setQuickError("");
  }

  function saveQuickProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const account = getStoredUser();
    if (!user || account?.id !== user.id || !account.isActive || account.role !== "JOB_SEEKER") {
      setQuickError("Please sign in again before saving.");
      return;
    }
    const next = Object.fromEntries(Object.entries(quickProfile).map(([key, value]) => [key, value.trim()])) as QuickProfile;
    if (!next.headline || !next.phone || !next.city || !next.country || !next.summary) {
      setQuickError("Please complete all required fields.");
      return;
    }
    if (!/^[+0-9\s()-]{7,20}$/.test(next.phone)) {
      setQuickError("Please enter a valid phone number.");
      return;
    }
    try {
      const key = draftKey("profile", account.id);
      const raw = sessionStorage.getItem(key);
      const existing = raw ? JSON.parse(raw) : {};
      if (!existing || typeof existing !== "object" || Array.isArray(existing)) throw new Error("Invalid saved draft");
      const previousForm = existing.form && typeof existing.form === "object" ? existing.form : {};
      sessionStorage.setItem(key, JSON.stringify({ ...existing, relocate: quickRelocate, form: { ...previousForm, ...next, fullName: account.name, email: account.email } }));
      setSnapshot(loadSnapshot(account.id));
      setQuickMessage("Profile draft saved in this browser tab. Server integration is pending.");
      closeProfileEditor();
    } catch {
      setQuickError("Unable to save your profile draft. Please check browser storage.");
    }
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || "Candidate";
  const form = snapshot.profile.form || {};
  const has = (key: string, fallback: unknown = "") => {
    const value = form[key] || fallback;
    return typeof value === "string" && value.trim().length > 0;
  };
  const languageCount = Array.isArray(snapshot.profile.languages) ? snapshot.profile.languages.length : 0;
  const count = (section: string) => snapshot.records[section]?.length || 0;
  const completed = [
    has("fullName", user?.name), has("headline"), has("email", user?.email),
    has("phone", user?.phone), has("city"), has("country"), has("summary"),
    languageCount > 0, count("projects") > 0,
  ];
  const percent = Math.round(completed.filter(Boolean).length / completed.length * 100);
  const sections = [
    ["Personal & contact details", "/candidate/profile#personal-details", completed.slice(0, 6).every(Boolean)],
    ["Professional summary", "/candidate/profile#professional-summary", completed[6]],
    ["Work experience", "/candidate/profile/experience", count("experience") > 0],
    ["Education", "/candidate/profile/education", count("education") > 0],
    ["Certifications & licenses", "/candidate/profile/certifications", count("certifications") > 0],
    ["Languages", "/candidate/profile#languages", languageCount > 0],
    ["Projects & portfolio", "/candidate/profile/projects", count("projects") > 0],
  ] as const;
  const demoCv = cvState === "unavailable" && showDemo;
  const cvName = primaryCv?.versionName || (cvState === "loading" ? "Loading CV…" : demoCv ? "Software Engineer CV" : "No primary CV");
  const cvStatus = primaryCv?.parsingStatus || (demoCv ? "PENDING_REVIEW" : "");
  const realSkills = snapshot.records.skills || [];
  const skillDemo = !realSkills.length && showDemo;
  const displayedSkills = skillDemo ? demoSkills : realSkills;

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
      <div className="space-y-5 pb-8">
        <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-border bg-linear-to-br from-surface via-surface to-primary/5 p-4 sm:p-6">
          <div>
            <p className="text-sm text-slate-500">Candidate portal / Dashboard</p>
            <h1 className="type-page-title mt-2">Welcome back, {firstName}</h1>
            <p className="text-sm text-slate-500">Keep your profile complete and up to date.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={showDemo} onClick={() => setShowDemo(value => !value)} className={outlineButton}>
              {showDemo ? "Hide demo data" : "Show demo data"}
            </button>
            <button type="button" onClick={openProfileEditor} className={outlineButton}><Pencil size={15}/> Edit profile</button>
            <Link href="/candidate/cv-management/upload" className={primaryButton}><Upload size={15}/> Upload new CV</Link>
          </div>
        </div>

        {quickMessage && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{quickMessage}</p>}

        <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className={summaryPanel + " dev07-action-card"}>
            <div className={summaryHeading}><h2>Profile completeness</h2></div>
            <div className="space-y-2">
              <p className="flex min-h-8 items-center text-2xl font-bold text-[#101d36]">{percent}%</p>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="dev07-progress-fill h-full rounded-full bg-blue-600" style={{width: percent + "%"}}/></div>
              <p className={summaryDescription}>Based on saved sign-in details and the profile draft saved in this tab.</p>
            </div>
            <div className="mt-auto pt-1"><Link href="/candidate/profile" className={actionLink}>Complete profile</Link></div>
          </Card>
          <Card className={summaryPanel}>
            <div className={summaryHeading}><h2>Profile status</h2></div>
            <div className="space-y-2">
              <div className={summaryValue}><span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700"><Check size={12}/> Account active</span></div>
              <p className={summaryDescription}>Profile visibility is not verified yet.</p>
            </div>
          </Card>
          <Card className={summaryPanel + " dev07-action-card"}>
            <div className={summaryHeading}><h2>Primary CV</h2>{demoCv && <DemoBadge/>}</div>
            <div className="space-y-2">
              <p className={summaryValue}><FileText size={20} className="shrink-0 text-red-500"/><span className="min-w-0 wrap-break-word">{cvName}</span></p>
              {cvStatus && <p className="text-xs leading-relaxed text-amber-700">{statusLabels[cvStatus] || cvStatus}</p>}
              {cvState === "unavailable" && !demoCv && <p className={summaryDescription}>CV service unavailable.</p>}
            </div>
            <div className="mt-auto pt-1"><Link href="/candidate/cv-management" className={actionLink}>View my CVs</Link></div>
          </Card>
          <Card className={summaryPanel + " dev07-action-card"}>
            <div className={summaryHeading}><h2>Data consent</h2></div>
            <div className="space-y-2">
              <p className={summaryValue}>{snapshot.localPrivacy === null ? "Privacy preferences" : snapshot.localPrivacy ? "Local draft: Allowed" : "Local draft: Not allowed"}</p>
              <p className={summaryDescription}>Actual recruiter visibility requires backend integration.</p>
            </div>
            <div className="mt-auto pt-1"><Link href="/candidate/settings/privacy" className={actionLink}>Manage consent</Link></div>
          </Card>
        </div>

        <Card className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600"><Sparkles size={22}/></div>
              <div><div className="flex items-center gap-2"><h2 className="text-sm font-bold">CV review & verification</h2>{demoCv && <DemoBadge/>}</div>
              <p className="mt-1 text-xs text-slate-500">Review and verify your CV information.</p></div>
            </div>
            <Link href="/candidate/cv-management/verification" className={primaryButton}>Review & verify <ArrowRight size={15}/></Link>
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {steps.map((step, index) => {
              const current = stageIndex[cvStatus] ?? -1;
              return <div key={step}><div className={"h-1.5 rounded-full " + (index === current && current === 2 ? "bg-amber-500" : index <= current ? "bg-emerald-500" : "bg-slate-200")}/><p className="mt-2 text-[11px] text-slate-500">{step}</p></div>;
            })}
          </div>
        </Card>

        <div className="grid gap-4 xl:grid-cols-3">
          <Card className={panel}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold">Complete your profile</h2>
              <span className="text-xs font-medium text-slate-500">{sections.filter(([, , done]) => done).length} of {sections.length} complete</span>
            </div>
            <ul className="divide-y divide-slate-100">{sections.map(([label, href, done]) => (
              <li key={label}>
                <Link href={href} className="dev07-checklist-row flex min-h-10 items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-800">
                  {done ? <Check size={16} className="shrink-0 text-emerald-600"/> : <Circle size={16} className="shrink-0 text-slate-400"/>}
                  <span className="min-w-0 flex-1">{label}<span className="sr-only">{done ? ", complete" : ", incomplete"}</span></span>
                  <span className="shrink-0 text-xs font-semibold text-blue-700">{done ? "Edit" : "View"}</span>
                  <ArrowRight size={13} aria-hidden="true" className="shrink-0 text-blue-500"/>
                </Link>
              </li>))}</ul>
          </Card>
          <Card className={listPanel}>
            <div className={listHeading}>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold">Skills snapshot</h2>
                {skillDemo && <DemoBadge/>}
              </div>

            </div>
            <div className="mb-4 space-y-2">
              {displayedSkills.length > 0 ? displayedSkills.slice(0, 5).map(skill => (
                <div key={skill.id} className={listRow}>
                  <span className="min-w-0 wrap-break-word font-medium">{skill.name}</span>
                  <span className={listBadge}>{skill.level}</span>
                </div>
              )) : <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No saved skills yet. Add your skills and proficiency levels.</p>}
            </div>
            <div className={listFooter + " grid grid-cols-1 gap-2 min-[420px]:grid-cols-3"}>
              {[["Manage skills", "skills"], ["Certifications", "certifications"], ["Projects", "projects"]].map(([label, path]) => (
                <Link key={path} href={"/candidate/profile/" + path} className="dev07-quick-link flex min-h-10 items-center justify-center rounded-lg border border-blue-100 bg-blue-50/60 px-2 py-2 text-center text-xs font-semibold text-blue-700 hover:border-blue-300 hover:bg-blue-100">{label}</Link>
              ))}
            </div>
          </Card>
          <Card className={listPanel}>
            <div className={listHeading}><h2 className="text-sm font-bold">Recent applications</h2>{showDemo && <DemoBadge/>}</div>
            <div className="mb-4 space-y-2">
              {showDemo ? demoApplications.map(item => (
                <div key={item.title} className={listRow}>
                  <span className="min-w-0 wrap-break-word font-medium">{item.title}</span>
                  <span className={listBadge}>{item.status}</span>
                </div>
              )) : <p className="text-sm text-slate-500">Recent applications are pending integration.</p>}
            </div>
            <div className={listFooter}><Link href="/candidate/applications" className={actionLink + " flex min-h-10 w-fit items-center"}>View applications</Link></div>
          </Card>
        </div>

        <Card className={panel}>
          <h2 className="mb-3 text-sm font-bold">Account information</h2>
          <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div><p className="text-xs text-slate-500">Full name</p><p className="mt-1 font-medium">{user?.name}</p></div>
            <div><p className="text-xs text-slate-500">Email</p><p className="mt-1 break-words font-medium">{user?.email}</p></div>
            <div><p className="text-xs text-slate-500">Phone number</p><p className="mt-1 font-medium">{user?.phone || "Not provided"}</p></div>
            <div><p className="text-xs text-slate-500">Account status</p><span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700"><ShieldCheck size={14}/> Active</span></div>
          </div>
        </Card>
      </div>
      <Modal
        open={editOpen}
        onClose={closeProfileEditor}
        title={<span className="flex items-center gap-3"><span className="rounded-lg bg-blue-50 p-2 text-blue-600"><Pencil size={18}/></span>Edit profile</span>}
        description="Update your contact details, work preferences and professional summary."
        size="lg"
        className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden border border-slate-200 p-4 sm:p-5 [&>div:first-child]:shrink-0 [&>p]:shrink-0 [&>div:last-child]:flex [&>div:last-child]:min-h-0 [&>div:last-child]:flex-col"
      >
        <form onSubmit={saveQuickProfile} className="flex min-h-0 flex-col">
          <div className="min-h-0 space-y-3 overflow-y-auto overscroll-contain px-1 pb-1 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input className={quickInputClass + " h-10! read-only:bg-slate-50"} label="Full name" value={user?.name || ""} readOnly />
            <Input className={quickInputClass + " h-10! read-only:bg-slate-50"} label="Email" type="email" value={user?.email || ""} readOnly />
            <Input className={quickInputClass + " h-10! read-only:bg-slate-50"} label="Headline / target role" value={quickProfile.headline} required onChange={e => updateQuickProfile("headline", e.target.value)} />
            <Input className={quickInputClass + " h-10! read-only:bg-slate-50"} label="Phone number" type="tel" value={quickProfile.phone} required onChange={e => updateQuickProfile("phone", e.target.value)} />
            <Input className={quickInputClass + " h-10! read-only:bg-slate-50"} label="City" value={quickProfile.city} required onChange={e => updateQuickProfile("city", e.target.value)} />
            <label className="grid gap-1 text-sm font-medium"><span>Country <span aria-hidden="true" className="text-red-600">*</span></span>
              <select required className={quickInputClass} value={quickProfile.country} onChange={e => updateQuickProfile("country", e.target.value)}>
                <option value="">Select an option</option>
                {Array.from(new Set(["Sri Lanka", "India", "Australia", "United Kingdom", "United States", ...(quickProfile.country ? [quickProfile.country] : [])])).map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
          </div>
          <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-medium">Work authorization
              <select className={quickInputClass} value={quickProfile.workAuthorization} onChange={e => updateQuickProfile("workAuthorization", e.target.value)}>
                <option value="">Select an option</option>
                {["Citizen — no sponsorship needed", "Sponsorship needed", "Work permit"].map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">Remote work preference
              <select className={quickInputClass} value={quickProfile.remotePreference} onChange={e => updateQuickProfile("remotePreference", e.target.value)}>
                <option value="">Select an option</option>
                {["Hybrid", "Remote", "On-site"].map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={quickRelocate} onChange={e => setQuickRelocate(e.target.checked)} className="size-4 accent-blue-600"/>Open to relocation</label>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input className={quickInputClass + " h-10! read-only:bg-slate-50"} label="LinkedIn" value={quickProfile.linkedin} onChange={e => updateQuickProfile("linkedin", e.target.value)} />
            <Input className={quickInputClass + " h-10! read-only:bg-slate-50"} label="GitHub" value={quickProfile.github} onChange={e => updateQuickProfile("github", e.target.value)} />
            <div className="sm:col-span-2"><Input className={quickInputClass + " h-10! read-only:bg-slate-50"} label="Portfolio" value={quickProfile.portfolio} onChange={e => updateQuickProfile("portfolio", e.target.value)} /></div>
          </div>
          <label className="grid gap-1 text-sm font-medium"><span>Professional summary <span aria-hidden="true" className="text-red-600">*</span></span>
            <textarea required rows={4} maxLength={1000} value={quickProfile.summary} onChange={e => updateQuickProfile("summary", e.target.value)} className={quickInputClass} />
            <span className="text-right text-xs text-slate-500">{quickProfile.summary.length}/1000</span>
          </label>
          <p className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">Profile changes are saved in this browser tab. Account name and email come from your signed-in account.</p>
          {quickError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{quickError}</p>}
          </div>
          <div className="mt-3 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <Link href="/candidate/profile" className={actionLink}>Open full profile</Link>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={closeProfileEditor}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
