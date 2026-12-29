"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Lock,
  UploadCloud,
  Zap,
} from "lucide-react";
import { Button, Textarea, useToast } from "@/components/ui";
import { MOCK_JOBS } from "../../mocks";
import { EvaluationShell } from "../common/EvaluationShell";

/**
 * Figma Frame 199:3 ("New AI Candidate Evaluation") — 3-step evaluation trigger workflow.
 */
export function NewEvaluationClient() {
  const router = useRouter();
  const notify = useToast();

  const [jobId, setJobId] = useState(MOCK_JOBS[0]?.job_id ?? "job-bi-analyst");
  const [source, setSource] = useState("Direct Application");
  const [fileName, setFileName] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [blindMode, setBlindMode] = useState(true);
  const [running, setRunning] = useState(false);

  const selectedJob =
    MOCK_JOBS.find((j) => j.job_id === jobId) ?? MOCK_JOBS[0]!;

  const handleRun = () => {
    setRunning(true);
    setTimeout(() => {
      notify({
        variant: "success",
        message: `AI evaluation queued for ${selectedJob.job_title} (${blindMode ? "Blind Screening ON" : "Standard mode"}).`,
      });
      setRunning(false);
      router.push("/recruiter/evaluations/eval-c1042");
    }, 450);
  };

  const headerRight = (
    <>
      <Link
        href="/recruiter/dashboard"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
      >
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>
      <span className="inline-flex items-center rounded-full bg-[#CCFBF1] px-3 py-1.5 text-xs font-semibold text-[#0F766E]">
        Explainable AI Engine v2.4
      </span>
    </>
  );

  return (
    <EvaluationShell
      title="New AI Candidate Evaluation"
      subtitle="Configure job criteria, upload CV snapshot, and enforce blind screening before scoring"
      headerRight={headerRight}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 8-col: 3-Step Form Cards */}
        <div className="space-y-5 lg:col-span-8">
          {/* Step 1: Select Job Requisition */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
                1
              </span>
              <div className="w-full space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Select Job Requisition
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    AI will evaluate the candidate against this role’s approved
                    requirement version
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="new-eval-job"
                      className="text-xs font-semibold text-[#0F172A]"
                    >
                      Active Role / Requisition
                    </label>
                    <select
                      id="new-eval-job"
                      value={jobId}
                      onChange={(e) => setJobId(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    >
                      {MOCK_JOBS.map((j) => (
                        <option key={j.job_id} value={j.job_id}>
                          {j.job_title} (Req v{j.requirement_version})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="new-eval-source"
                      className="text-xs font-semibold text-[#0F172A]"
                    >
                      Candidate Source
                    </label>
                    <select
                      id="new-eval-source"
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    >
                      <option>Direct Application</option>
                      <option>Recruiter Upload</option>
                      <option>Internal Referral</option>
                      <option>Talent Pool Re-Screen</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Step 2: Upload Candidate CV / Resume */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
                2
              </span>
              <div className="w-full space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Upload Candidate CV / Resume
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Supported formats: PDF, DOCX (Max 10MB) — creates an
                    immutable CV snapshot
                  </p>
                </div>

                <label
                  htmlFor="cv-file-upload"
                  className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF]/40"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#2563EB]">
                    <UploadCloud className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {fileName
                      ? `Selected: ${fileName}`
                      : "Click to upload or drag and drop CV here"}
                  </span>
                  <span className="text-xs text-[#64748B]">
                    PDF or DOCX up to 10MB · PII stripped before external LLM
                    inference
                  </span>
                  <input
                    id="cv-file-upload"
                    type="file"
                    accept=".pdf,.docx"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      setFileName(f ? f.name : null);
                    }}
                  />
                </label>

                <Textarea
                  label="Or paste CV / portfolio summary (optional)"
                  placeholder="Paste additional text, GitHub links, or recruiter notes to assist evidence extraction..."
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Step 3: Screening & Privacy Settings */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
                3
              </span>
              <div className="w-full space-y-3">
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    Screening & Privacy Settings
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Control bias reduction before generating the AI scorecard
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E9D5FF] bg-[#FAF5FF] p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F3E8FF] text-[#7C3AED]">
                      <Lock className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#0F172A]">
                        Enable Blind Screening Mode
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        Automatically masks name, photo, gender & university
                        before recruiter review.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={blindMode}
                    aria-label="Enable Blind Screening Mode"
                    onClick={() => setBlindMode((v) => !v)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      blindMode ? "bg-[#2563EB]" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                        blindMode ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right 4-col: Criteria Weighting, What Happens Next & Included Modules */}
        <div className="space-y-5 lg:col-span-4">
          {/* Criteria Weighting Card */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Criteria Weighting
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Applied automatically for Req v{selectedJob.requirement_version}{" "}
              (BR-004 sum = 100%)
            </p>
            <div className="mt-4 space-y-3 text-xs">
              {[
                {
                  label: "Technical Skills Match",
                  pct: selectedJob.scoring_weights.skills,
                  bar: "bg-[#2563EB]",
                  text: "text-[#2563EB]",
                },
                {
                  label: "Relevant Experience",
                  pct: selectedJob.scoring_weights.experience,
                  bar: "bg-[#14B8A6]",
                  text: "text-[#0F766E]",
                },
                {
                  label: "Domain & Industry Fit",
                  pct: selectedJob.scoring_weights.domain,
                  bar: "bg-[#8B5CF6]",
                  text: "text-[#7C3AED]",
                },
                {
                  label: "Education & Certs",
                  pct: selectedJob.scoring_weights.education,
                  bar: "bg-slate-500",
                  text: "text-slate-600",
                },
              ].map((w) => (
                <div key={w.label} className="space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span className="text-[#0F172A]">{w.label}</span>
                    <span className={`tabular-nums ${w.text}`}>{w.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${w.bar}`}
                      style={{ width: `${w.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Dark Navy What Happens Next Card */}
          <section className="rounded-2xl bg-[#101D36] p-5 text-white shadow-md">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold">
                <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
                What Happens Next
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5EEAD4]">
                3 Steps
              </span>
            </div>

            <ol className="mt-4 space-y-3 text-xs text-slate-300">
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/10 text-[11px] font-bold text-white">
                  1
                </span>
                <span>
                  AI parses skills, projects, and leadership evidence from the
                  immutable CV snapshot.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/10 text-[11px] font-bold text-white">
                  2
                </span>
                <span>
                  Generates 6-dimension scores, strengths, verification flags,
                  and a separate confidence metric.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/10 text-[11px] font-bold text-white">
                  3
                </span>
                <span>
                  Saves an immutable baseline before any human override is
                  recorded.
                </span>
              </li>
            </ol>

            <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Estimated Turnaround</span>
                <span className="font-semibold text-[#14B8A6]">
                  ~12 sec / CV
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Audit Trail</span>
                <span className="font-semibold text-white">
                  Immutable Log Enabled
                </span>
              </div>
            </div>
          </section>

          {/* Included in AI Report Card */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Included in AI Report
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  Auto-generated advisory output
                </p>
              </div>
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                4 Modules
              </span>
            </div>

            <ul className="mt-3.5 space-y-2 text-xs font-semibold">
              {[
                {
                  name: "6-Dimension Scorecard",
                  tag: "Criteria",
                  bg: "bg-[#EFF6FF] text-[#1D4ED8]",
                },
                {
                  name: "Confidence % & Band",
                  tag: "Reliability",
                  bg: "bg-[#F0FDFA] text-[#0F766E]",
                },
                {
                  name: "Verbatim CV Evidence",
                  tag: "Quotes",
                  bg: "bg-[#F0FDF4] text-[#166534]",
                },
                {
                  name: "Proficiency & Flags",
                  tag: "BR-025",
                  bg: "bg-[#FFFBEB] text-[#92400E]",
                },
              ].map((mod) => (
                <li
                  key={mod.name}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 ${mod.bg}`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Check aria-hidden className="h-3.5 w-3.5" />
                    {mod.name}
                  </span>
                  <span className="text-[11px] opacity-80">{mod.tag}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Primary Actions */}
          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              className="flex-1"
              loading={running}
              leftIcon={<Zap />}
              onClick={handleRun}
            >
              Run AI Evaluation
            </Button>
            <Link
              href="/recruiter/dashboard"
              className="inline-flex h-11 items-center rounded-md border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </EvaluationShell>
  );
}
