// src/app/interviewer/interviews/[id]/page.tsx
"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { UnifiedDashboardLayout } from "@/components/layouts/UnifiedDashboardLayout";
import {
  DEV21_API_BASE,
  DEMO_USERS,
  MockUser,
  buildDev21Headers,
  detectLiveJwtToken,
} from "@/features/scorecards/utils/dev21Auth";

interface CompetencyRating {
  competency: string;
  rating: number;
  justification: string;
}

interface SkillGapVerification {
  skillName: string;
  severity: string;
  evidence?: string;
  status: "VERIFIED" | "STILL_A_GAP" | "NOT_ASSESSED";
  notes: string;
}

interface InterviewQuestionItem {
  id: string;
  questionText: string;
  category: string;
  targetSkillGap: string | null;
  evidenceUsed: string | null;
  expectedRubric: string | null;
  source: "AI_GENERATED" | "BANK_FALLBACK" | "CUSTOM_EDITED";
  isEdited: boolean;
}

const RECOMMENDATIONS = [
  { value: "STRONG_HIRE", label: "Strong Hire", color: "bg-emerald-600 text-white" },
  { value: "HIRE", label: "Hire", color: "bg-teal-600 text-white" },
  { value: "NO_HIRE", label: "No Hire", color: "bg-amber-600 text-white" },
  { value: "STRONG_NO_HIRE", label: "Strong No Hire", color: "bg-rose-600 text-white" },
] as const;

function InterviewAssessmentWorkspaceContent() {
  const params = useParams<{ id: string }>();
  const interviewId = String(params?.id || "int-dev21-001");

  const [mockUser, setMockUser] = useState<MockUser>(DEMO_USERS[0]);
  const [hasLiveAuth, setHasLiveAuth] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "success" | "warn" | "error"; text: string } | null>(null);

  const [interview, setInterview] = useState<any>(null);
  const [jobRequirements, setJobRequirements] = useState<any>(null);
  const [skillGaps, setSkillGaps] = useState<any[]>([]);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [questions, setQuestions] = useState<InterviewQuestionItem[]>([]);

  // Question generation & inline editing
  const [questionCount, setQuestionCount] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [editingQId, setEditingQId] = useState<string | null>(null);
  const [editingQText, setEditingQText] = useState("");
  const [savingQ, setSavingQ] = useState(false);

  // Scorecard state
  const [scorecardId, setScorecardId] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
  const [competencyRatings, setCompetencyRatings] = useState<CompetencyRating[]>([]);
  const [skillGapVerifications, setSkillGapVerifications] = useState<SkillGapVerification[]>([]);
  const [recommendation, setRecommendation] = useState<string>("");
  const [finalComments, setFinalComments] = useState("");
  const [savingScorecard, setSavingScorecard] = useState(false);
  const [submittingScorecard, setSubmittingScorecard] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    setBanner(null);
    try {
      const res = await fetch(`${DEV21_API_BASE}/interviews/${interviewId}/questions`, {
        headers: buildDev21Headers(mockUser),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || "Failed to load interview assessment workspace.");
        return;
      }

      setInterview(data.interview);
      setJobRequirements(data.jobRequirements);
      setSkillGaps(data.skillGaps || []);
      setEvaluation(data.candidateEvaluation);
      setQuestions(data.questions || []);

      const existing = data.myScorecard;
      const defaultCompetencies: string[] = data.jobRequirements?.competenciesToAssess || [
        "Technical Proficiency",
        "System Design & Architecture",
        "Problem Solving",
        "Communication & Collaboration",
      ];

      if (existing) {
        setScorecardId(existing.id || existing._id);
        setIsLocked(Boolean(existing.isLocked || existing.status === "SUBMITTED"));
        setSubmittedAt(existing.submittedAt || null);
        setCompetencyRatings(
          existing.competencyRatings?.length
            ? existing.competencyRatings
            : defaultCompetencies.map((c) => ({ competency: c, rating: 3, justification: "" }))
        );
        setSkillGapVerifications(
          existing.skillGapVerifications?.length
            ? existing.skillGapVerifications
            : (data.skillGaps || []).map((g: any) => ({
                skillName: g.skillName,
                severity: g.severity,
                evidence: g.evidence,
                status: "NOT_ASSESSED",
                notes: "",
              }))
        );
        setRecommendation(existing.recommendation || "");
        setFinalComments(existing.finalComments || "");
      } else {
        setScorecardId(null);
        setIsLocked(false);
        setSubmittedAt(null);
        setCompetencyRatings(
          defaultCompetencies.map((c) => ({ competency: c, rating: 3, justification: "" }))
        );
        setSkillGapVerifications(
          (data.skillGaps || []).map((g: any) => ({
            skillName: g.skillName,
            severity: g.severity,
            evidence: g.evidence,
            status: "NOT_ASSESSED",
            notes: "",
          }))
        );
        setRecommendation("");
        setFinalComments("");
      }
    } catch {
      setError("Could not connect to the backend API. Make sure the backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  }, [interviewId, mockUser]);

  useEffect(() => {
    setHasLiveAuth(Boolean(detectLiveJwtToken()));
    loadWorkspace();
  }, [loadWorkspace]);

  const liveAverageScore = useMemo(() => {
    if (!competencyRatings.length) return "0.00";
    const total = competencyRatings.reduce((acc, item) => acc + item.rating, 0);
    return (total / competencyRatings.length).toFixed(2);
  }, [competencyRatings]);

  const handleGenerateQuestions = async () => {
    setGenerating(true);
    setBanner(null);
    setFallbackNotice(null);
    try {
      const res = await fetch(`${DEV21_API_BASE}/interviews/${interviewId}/questions/regenerate`, {
        method: "POST",
        headers: buildDev21Headers(mockUser),
        credentials: "include",
        body: JSON.stringify({ questionCount }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "error", text: data?.message || "Failed to generate questions." });
        return;
      }
      setQuestions(data.questions || []);
      if (data.usedFallback) {
        setFallbackNotice(data.fallbackReason || "Loaded approved competency bank fallback questions.");
      } else {
        setBanner({ type: "success", text: "AI interview questions generated successfully." });
      }
    } catch {
      setBanner({ type: "error", text: "Network error while generating questions." });
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveEditedQuestion = async (qId: string) => {
    if (editingQText.trim().length < 5) {
      setBanner({ type: "error", text: "Question text must be at least 5 characters." });
      return;
    }
    setSavingQ(true);
    try {
      const res = await fetch(`${DEV21_API_BASE}/interviews/${interviewId}/questions/${qId}`, {
        method: "PATCH",
        headers: buildDev21Headers(mockUser),
        credentials: "include",
        body: JSON.stringify({ questionText: editingQText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "error", text: data?.message || "Failed to update question." });
        return;
      }
      setQuestions((prev) => prev.map((q) => (q.id === qId ? data.data : q)));
      setEditingQId(null);
      setEditingQText("");
      setBanner({ type: "success", text: "Interview question updated." });
    } finally {
      setSavingQ(false);
    }
  };

  const saveDraftInternal = async (): Promise<string | null> => {
    const payload = {
      competencyRatings,
      skillGapVerifications,
      recommendation: recommendation || null,
      finalComments,
    };

    const url = scorecardId
      ? `${DEV21_API_BASE}/scorecards/${scorecardId}`
      : `${DEV21_API_BASE}/interviews/${interviewId}/scorecards`;
    const method = scorecardId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: buildDev21Headers(mockUser),
      credentials: "include",
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({ type: "error", text: data?.message || "Failed to save draft scorecard." });
      return null;
    }
    const savedId = data.data?.id || data.data?._id || scorecardId;
    setScorecardId(savedId);
    return savedId;
  };

  const handleSaveDraft = async () => {
    setSavingScorecard(true);
    setBanner(null);
    try {
      const id = await saveDraftInternal();
      if (id) setBanner({ type: "success", text: "Draft scorecard saved." });
    } finally {
      setSavingScorecard(false);
    }
  };

  const handleSubmitAndLock = async () => {
    if (!recommendation) {
      setBanner({ type: "error", text: "Please select a Hiring Recommendation before submitting." });
      return;
    }
    const confirmed = window.confirm(
      "Once submitted, your scorecard is permanently locked and cannot be edited. Continue?"
    );
    if (!confirmed) return;

    setSubmittingScorecard(true);
    setBanner(null);
    try {
      const savedId = await saveDraftInternal();
      if (!savedId) return;

      const res = await fetch(`${DEV21_API_BASE}/scorecards/${savedId}/submit`, {
        method: "POST",
        headers: buildDev21Headers(mockUser),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "error", text: data?.message || "Failed to submit scorecard." });
        return;
      }
      setIsLocked(true);
      setSubmittedAt(data.data?.submittedAt || new Date().toISOString());
      setBanner({
        type: "success",
        text: "Scorecard submitted and permanently locked! Peer panelist feedback is now unlocked.",
      });
    } finally {
      setSubmittingScorecard(false);
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto p-8 text-center text-slate-500">Loading interview workspace...</div>;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 space-y-3">
          <div className="font-bold">Unable to load interview workspace</div>
          <p className="text-sm">{error}</p>
          <button onClick={loadWorkspace} className="px-4 py-2 text-xs font-semibold bg-rose-600 text-white rounded-lg">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {!hasLiveAuth && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
          <span className="font-semibold text-amber-900">
            Testing Mode (Auto-hides when DEV-04 Login is active):
          </span>
          <div className="flex gap-2">
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                onClick={() => setMockUser(u)}
                className={`px-2.5 py-1 rounded font-medium ${
                  mockUser.id === u.id ? "bg-amber-600 text-white" : "bg-white border text-slate-700"
                }`}
              >
                {u.name} ({u.role})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {interview?.roundName || "Interview Assessment"} • ID: {interviewId}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            {interview?.candidateName || "Candidate"} — {jobRequirements?.jobTitle || "Role"}
          </h1>
          <div className="flex flex-wrap gap-2 mt-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
              AI Match Score: {evaluation?.matchScore ?? "--"}%
            </span>
            {(jobRequirements?.requiredSkills || []).map((skill: string) => (
              <span key={skill} className="px-2 py-1 rounded-full bg-slate-100 text-slate-700">
                {skill}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/interviewer/scorecards"
            className="px-3.5 py-2 text-xs font-semibold border rounded-lg hover:bg-slate-50"
          >
            ← My Scorecards
          </Link>
          <Link
            href={`/interviewer/interviews/${interviewId}/feedback-summary`}
            className="px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
          >
            Panel Feedback Summary →
          </Link>
        </div>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-lg text-sm font-medium border ${
            banner.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : banner.type === "warn"
              ? "bg-amber-50 border-amber-200 text-amber-900"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: AI Questions & Candidate Context */}
        <div className="lg:col-span-5 space-y-5">
          {/* Candidate Evaluation Signals */}
          <div className="p-4 bg-white border rounded-xl shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Candidate AI Evaluation Context (DEV-16 / DEV-17)</h2>
            {evaluation?.strengths?.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-emerald-700 mb-1">Key Strengths</div>
                <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">
                  {evaluation.strengths.map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {skillGaps.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-rose-700 mb-1">Detected Skill Gaps to Probe</div>
                <div className="space-y-2">
                  {skillGaps.map((g: any, i: number) => (
                    <div key={i} className="p-2.5 rounded-lg bg-rose-50/70 border border-rose-100 text-xs">
                      <div className="flex items-center justify-between font-semibold text-slate-900">
                        <span>{g.skillName}</span>
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px]">
                          {g.severity}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1">{g.evidence}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* AI Interview Questions Panel */}
          <div className="p-4 bg-white border rounded-xl shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">AI Interview Questions</h2>
                <p className="text-xs text-slate-500">Tailored to JD skills & verified skill gaps (AI-SPEC-06)</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="text-xs border rounded-lg px-2 py-1.5 bg-white"
                >
                  {[3, 5, 8, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} Qs
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleGenerateQuestions}
                  disabled={generating}
                  className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  {generating ? "Generating..." : questions.length ? "Regenerate" : "Generate Questions"}
                </button>
              </div>
            </div>

            {fallbackNotice && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                <strong>Fallback Active:</strong> {fallbackNotice}
              </div>
            )}

            {questions.length === 0 ? (
              <div className="p-6 text-center border-2 border-dashed rounded-lg text-xs text-slate-500">
                No questions generated yet. Click <strong>Generate Questions</strong> to create role-specific questions.
              </div>
            ) : (
              <div className="space-y-3">
                {questions.map((q, idx) => (
                  <div key={q.id} className="p-3.5 border rounded-lg bg-slate-50/60 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                      <span className="font-semibold text-indigo-700">
                        Q{idx + 1} • {q.category}
                        {q.targetSkillGap ? ` (${q.targetSkillGap})` : ""}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white border text-slate-600 font-medium">
                        {q.source}
                      </span>
                    </div>

                    {editingQId === q.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          value={editingQText}
                          onChange={(e) => setEditingQText(e.target.value)}
                          className="w-full text-xs border rounded-lg p-2 bg-white"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveEditedQuestion(q.id)}
                            disabled={savingQ}
                            className="px-2.5 py-1 text-xs font-semibold bg-indigo-600 text-white rounded"
                          >
                            {savingQ ? "Saving..." : "Save"}
                          </button>
                          <button
                            onClick={() => setEditingQId(null)}
                            className="px-2.5 py-1 text-xs border rounded bg-white"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-900">{q.questionText}</p>
                        {q.expectedRubric && (
                          <p className="text-xs text-slate-600">
                            <strong>Rubric:</strong> {q.expectedRubric}
                          </p>
                        )}
                        {q.evidenceUsed && (
                          <p className="text-[11px] text-slate-500">
                            <strong>Basis:</strong> {q.evidenceUsed}
                          </p>
                        )}
                        <button
                          onClick={() => {
                            setEditingQId(q.id);
                            setEditingQText(q.questionText);
                          }}
                          className="text-xs font-semibold text-indigo-600 hover:underline"
                        >
                          Edit Question
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Structured Interview Scorecard */}
        <div className="lg:col-span-7 space-y-5">
          <div className="p-5 bg-white border rounded-xl shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Structured Interview Scorecard</h2>
                <p className="text-xs text-slate-500">
                  Rate each competency from 1 to 5 with written justification. Submitted scorecards lock permanently.
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                    isLocked ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {isLocked ? "SUBMITTED & LOCKED" : scorecardId ? "DRAFT SAVED" : "NEW SCORECARD"}
                </span>
                <div className="text-xs text-slate-600 mt-1">
                  Overall Average: <strong className="text-slate-900">{liveAverageScore} / 5.00</strong>
                </div>
              </div>
            </div>

            {isLocked && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
                <span>
                  This scorecard was permanently locked{submittedAt ? ` on ${new Date(submittedAt).toLocaleString()}` : ""}.
                </span>
                <Link
                  href={`/interviewer/interviews/${interviewId}/feedback-summary`}
                  className="px-3 py-1.5 bg-emerald-700 text-white font-semibold rounded-lg"
                >
                  View Peer Panel Feedback →
                </Link>
              </div>
            )}

            {/* Competency Ratings */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800">1. Competency Ratings (1 = Weak, 5 = Exceptional)</h3>
              {competencyRatings.map((item, idx) => (
                <div key={item.competency} className="p-4 border rounded-lg space-y-2.5 bg-slate-50/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{item.competency}</span>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <button
                          key={score}
                          type="button"
                          disabled={isLocked}
                          onClick={() =>
                            setCompetencyRatings((prev) =>
                              prev.map((c, i) => (i === idx ? { ...c, rating: score } : c))
                            )
                          }
                          className={`w-8 h-8 rounded-lg text-xs font-bold border transition ${
                            item.rating === score
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-white text-slate-700 hover:bg-slate-100"
                          } disabled:opacity-60`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    disabled={isLocked}
                    placeholder={`Evidence & justification for ${item.competency} (min 5 characters)...`}
                    value={item.justification}
                    onChange={(e) =>
                      setCompetencyRatings((prev) =>
                        prev.map((c, i) => (i === idx ? { ...c, justification: e.target.value } : c))
                      )
                    }
                    className="w-full text-xs border rounded-lg p-2.5 bg-white disabled:bg-slate-100"
                  />
                </div>
              ))}
            </div>

            {/* Skill Gap Verifications */}
            {skillGapVerifications.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-800">2. Skill Gap Verification Checklist</h3>
                {skillGapVerifications.map((gap, idx) => (
                  <div key={gap.skillName} className="p-3.5 border rounded-lg space-y-2 bg-slate-50/50">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {gap.skillName} <span className="text-rose-600">({gap.severity})</span>
                      </span>
                      <select
                        disabled={isLocked}
                        value={gap.status}
                        onChange={(e) =>
                          setSkillGapVerifications((prev) =>
                            prev.map((g, i) =>
                              i === idx ? { ...g, status: e.target.value as SkillGapVerification["status"] } : g
                            )
                          )
                        }
                        className="text-xs border rounded-lg px-2.5 py-1 bg-white disabled:bg-slate-100"
                      >
                        <option value="NOT_ASSESSED">Not Assessed</option>
                        <option value="VERIFIED">Verified in Interview</option>
                        <option value="STILL_A_GAP">Confirmed Still a Gap</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      disabled={isLocked}
                      placeholder="Verification observation notes..."
                      value={gap.notes}
                      onChange={(e) =>
                        setSkillGapVerifications((prev) =>
                          prev.map((g, i) => (i === idx ? { ...g, notes: e.target.value } : g))
                        )
                      }
                      className="w-full text-xs border rounded-lg px-2.5 py-1.5 bg-white disabled:bg-slate-100"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Hiring Recommendation */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800">3. Final Hiring Recommendation</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {RECOMMENDATIONS.map((rec) => (
                  <button
                    key={rec.value}
                    type="button"
                    disabled={isLocked}
                    onClick={() => setRecommendation(rec.value)}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition ${
                      recommendation === rec.value
                        ? `${rec.color} border-transparent`
                        : "bg-white text-slate-700 hover:bg-slate-50"
                    } disabled:opacity-60`}
                  >
                    {rec.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Final Comments */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800">4. Overall Summary Comments</h3>
              <textarea
                rows={3}
                disabled={isLocked}
                placeholder="Summarize candidate readiness, risks, and onboarding notes..."
                value={finalComments}
                onChange={(e) => setFinalComments(e.target.value)}
                className="w-full text-xs border rounded-lg p-2.5 bg-white disabled:bg-slate-100"
              />
            </div>

            {/* Action Buttons */}
            {!isLocked && (
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={savingScorecard || submittingScorecard}
                  className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                >
                  {savingScorecard ? "Saving Draft..." : "Save Draft"}
                </button>
                <button
                  type="button"
                  onClick={handleSubmitAndLock}
                  disabled={savingScorecard || submittingScorecard}
                  className="px-5 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submittingScorecard ? "Submitting..." : "Submit & Permanently Lock"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InterviewAssessmentWorkspacePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading interview workspace...</div>}>
      <UnifiedDashboardLayout role="interviewer">
        <InterviewAssessmentWorkspaceContent />
      </UnifiedDashboardLayout>
    </Suspense>
  );
}