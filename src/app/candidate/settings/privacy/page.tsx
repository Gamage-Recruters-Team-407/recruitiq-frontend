"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ShieldCheck, Download, Trash2, LockKeyhole, Info } from "lucide-react";
import { Button, Card, ConfirmDialog } from "@/components/ui";
import styles from "@/app/candidate/candidate-interactions.module.css";
import { draftKey, useCandidateDraft } from "@/features/candidate-profile/use-candidate-draft";
import { isRecordList } from "@/features/candidate-profile/record-utils";
import { getStoredUser } from "@/features/auth/utils/session";
import type { AuthUser } from "@/features/auth/types";

type Privacy = {
  talentPool: boolean;
  requestDate: string;
  skillFeedback?: boolean;
  learningEmail?: boolean;
  sms?: boolean;
};

const initialPrivacy: Privacy = { talentPool: false, requestDate: "" };

function isPrivacy(value: unknown): value is Privacy {
  if (!value || typeof value !== "object") return false;
  const data = value as Privacy;
  return typeof data.talentPool === "boolean" && typeof data.requestDate === "string";
}

function PrivacyForm({ user, data, save }: {
  user: AuthUser;
  data: Privacy;
  save: (nextValue: Privacy, successMessage: string) => boolean;
}) {
  const [consent, setConsent] = useState(data.talentPool);
  const [skillFeedback, setSkillFeedback] = useState(Boolean(data.skillFeedback));
  const [learningEmail, setLearningEmail] = useState(Boolean(data.learningEmail));
  const [sms, setSms] = useState(Boolean(data.sms));
  const changed = consent !== data.talentPool || skillFeedback !== Boolean(data.skillFeedback) || learningEmail !== Boolean(data.learningEmail) || sms !== Boolean(data.sms);
  const [exportOpen, setExportOpen] = useState(false);
  const [erasureOpen, setErasureOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function saveConsent() {
    setError("");
    setNotice("");
    save({ ...data, talentPool: consent, skillFeedback, learningEmail, sms }, "Consent preference saved in this browser tab only.");
  }

  function exportData() {
    setError("");
    setNotice("");
    try {
      if (getStoredUser()?.id !== user.id) throw new Error("Session changed");
      const records: Record<string, unknown> = {};
      for (const section of ["education", "experience", "skills", "certifications", "projects"]) {
        const stored = sessionStorage.getItem(draftKey(section, user.id));
        const items: unknown = stored ? JSON.parse(stored) : [];
        if (!isRecordList(items)) throw new Error("Invalid draft data");
        records[section] = items;
      }
      const profileRaw = sessionStorage.getItem(draftKey("profile", user.id));
      const profileDraft: unknown = profileRaw ? JSON.parse(profileRaw) : null;
      const file = new Blob([JSON.stringify({
        scope: "Browser draft only",
        exportedAt: new Date().toISOString(),
        records,
        profileDraft,
        privacy: data,
      }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "recruitiq-draft-data.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice("Browser draft export prepared.");
      setExportOpen(false);
    } catch {
      setError("Could not export the browser draft. Please check your session and saved records.");
      setExportOpen(false);
    }
  }

  function requestErasure(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (confirmation !== "DELETE") {
      setError("Type DELETE to confirm the preview.");
      return;
    }
    if (save({ ...data, requestDate: new Date().toISOString() }, "Erasure request preview saved locally. No account or server data was deleted.")) {
      setErasureOpen(false);
      setConfirmation("");
      setError("");
      setNotice("");
    }
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4">
        {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <Card className="space-y-4 p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="rounded-lg bg-blue-50 p-3 text-blue-600"><ShieldCheck size={22} /></span>
            <div>
              <h2 className="font-semibold text-[#101d36]">Talent pool consent</h2>
              <p className="mt-1 text-sm text-slate-500">Choose whether to allow eligible recruiters to discover your candidate profile in the talent pool.</p>
            </div>
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-4 transition-colors hover:bg-slate-50">
            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 size-4 accent-blue-600" />
            <span className="space-y-1">
              <strong className="block text-sm">Allow talent pool visibility</strong>
              <span className="block text-xs text-slate-500">Optional. You can change your preference at any time. This preview does not change live recruiter access.</span>
            </span>
          </label>
          <div className="space-y-2 rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-semibold">Skill-gap feedback & notifications</h3>
            <p className="text-xs text-slate-500">Optional browser draft preferences only. No real notifications are sent.</p>
            {[
              {label: "Show skill-gap reports when employers allow it", value: skillFeedback, set: setSkillFeedback},
              {label: "Email me learning recommendations", value: learningEmail, set: setLearningEmail},
              {label: "SMS notifications", value: sms, set: setSms}
            ].map(item => <label key={item.label} className="flex cursor-pointer items-center gap-2 rounded-md p-2 text-sm transition-colors hover:bg-slate-50"><input type="checkbox" checked={item.value} onChange={e => item.set(e.target.checked)} className="size-4 accent-blue-600" />{item.label}</label>)}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3">
            <p className="text-sm text-slate-600">Saved draft preference: <strong className={data.talentPool ? "text-emerald-700" : "text-slate-800"}>{data.talentPool ? "Allowed" : "Not allowed"}</strong></p>
            {changed && <span role="status" className="text-xs font-semibold text-amber-700">Unsaved changes</span>}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => { setConsent(data.talentPool); setSkillFeedback(Boolean(data.skillFeedback)); setLearningEmail(Boolean(data.learningEmail)); setSms(Boolean(data.sms)); }} disabled={!changed}>Cancel</Button>
            <Button onClick={saveConsent} disabled={!changed}>Save preference</Button>
          </div>
        </Card>
        <Card className="space-y-4 p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="rounded-lg bg-blue-50 p-3 text-blue-600"><Download size={22} /></span>
            <div>
              <h2 className="font-semibold text-[#101d36]">Export personal data</h2>
              <p className="mt-1 text-sm text-slate-500">Download your locally saved profile, education, experience, skills, certifications, projects and privacy preferences as a JSON file.</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">This export excludes account credentials, CVs, applications, legacy unscoped profile drafts and all server-side records. Full personal data export requires backend integration.</p>
          <Button variant="outline" leftIcon={<Download />} onClick={() => setExportOpen(true)}>Download draft data</Button>
        </Card>
        <Card className="space-y-4 border-red-200 p-5">
          <div className="flex items-start gap-3">
            <span className="rounded-lg bg-red-50 p-3 text-red-600"><Trash2 size={22} /></span>
            <div>
              <h2 className="font-semibold text-red-800">Account erasure request</h2>
              <p className="mt-1 text-sm text-slate-500">Preview requesting deletion of your account and associated personal information.</p>
            </div>
          </div>
          <p className="rounded-md bg-red-50 p-3 text-xs text-red-800">Actual erasure requires verified identity, a server-side request and coordination with dependent modules. This form does not submit a real request.</p>
          {data.requestDate && <p role="status" className="rounded-md bg-slate-50 p-3 text-sm">Local request preview recorded: <strong>{data.requestDate.slice(0, 10)}</strong></p>}
          {erasureOpen ? (
            <form onSubmit={requestErasure} className="space-y-3 rounded-lg border border-red-200 p-4">
              <label className="grid gap-1 text-sm font-medium">Type DELETE to confirm the request preview
                <input value={confirmation} onChange={e => setConfirmation(e.target.value)} required autoComplete="off" className="rounded-md border border-slate-200 p-2 text-sm" />
              </label>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" onClick={() => { setErasureOpen(false); setConfirmation(""); setError(""); }}>Cancel</Button>
                <button type="submit" disabled={confirmation !== "DELETE"} className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">Save request preview</button>
              </div>
            </form>
          ) : <button type="button" onClick={() => { setErasureOpen(true); setError(""); }} className="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">{data.requestDate ? "Preview another request" : "Preview account erasure"}</button>}
        </Card>
      </div>
      <aside className="space-y-4">
        <Card className="space-y-3 p-5">
          <h2 className="flex items-center gap-2 font-semibold"><LockKeyhole size={16} /> Privacy overview</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-2"><dt className="text-slate-500">Talent pool consent</dt><dd className="font-medium">{data.talentPool ? "Allowed" : "Not allowed"}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-slate-500">Erasure</dt><dd className="font-medium">{data.requestDate ? "Local preview" : "Not requested"}</dd></div>
          </dl>
        </Card>
        <Card className="space-y-2 p-5">
          <h2 className="font-semibold">Data retention</h2>
          <p className="text-sm text-slate-600">Retention expiry is not available yet.</p>
          <p className="text-xs text-slate-500">Renewal requires the verified retention API.</p>
          <Button disabled>Renew consent (pending)</Button>
        </Card>
        <Card className="space-y-2 p-5">
          <h2 className="font-semibold">Consent activity</h2>
          <p className="text-xs text-slate-500">Server-side consent audit history is not connected.</p>
        </Card>
        <div className="flex gap-2 rounded-lg border border-blue-200 bg-blue-50 p-4 text-xs leading-relaxed text-blue-800">
          <Info size={16} className="shrink-0" />
          <p>These controls are for frontend testing with synthetic candidate records. Real consent, retention, data export and verified account erasure are not connected yet.</p>
        </div>
      </aside>
      <ConfirmDialog open={exportOpen} title="Download draft data?" description="The downloaded JSON contains your saved browser draft. Keep it private." onClose={() => setExportOpen(false)} onConfirm={exportData} confirmLabel="Download" />
    </div>
  );
}

export default function PrivacyPage() {
  const { user, data, loading, error, message, save } = useCandidateDraft("privacy", initialPrivacy, isPrivacy);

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
      <div className="mb-5 rounded-xl border border-border bg-linear-to-br from-surface via-surface to-primary/5 p-4 sm:p-6">
        <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    <Link href="/candidate/dashboard" className="font-medium text-blue-700 underline-offset-2 hover:underline">Candidate portal</Link>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">Privacy &amp; consent</span>
                  </nav>
        <h1 className="type-page-title mt-2">Privacy & consent</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your privacy preferences and personal data.</p>
      </div>
      {error && <p role="alert" className="mb-3 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="mb-3 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      {!loading && user && <PrivacyForm key={user.id} user={user} data={data} save={save} />}
    </div>
  );
}
