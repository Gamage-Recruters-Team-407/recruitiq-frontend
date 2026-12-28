// src/app/interviewer/interviews/[id]/page.tsx
"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

// [SWAP WITH DEV-03]: Replace native buttons/cards with shared UI components
// from DEV-03 (Dahami) once ready in src/components/ui/

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type CompetencyRating = {
  competency: string;
  rating: number;
  justification: string;
};

type SkillGapVerification = {
  skillName: string;
  severity: string;
  evidence?: string;
  status: "VERIFIED" | "STILL_A_GAP" | "NOT_ASSESSED";
  notes: string;
};

type InterviewQuestion = {
  id: string;
  questionText: string;
  category: string;
  targetSkillGap?: string | null;
  evidenceUsed?: string | null;
  expectedRubric?: string | null;
  source: "AI_GENERATED" | "BANK_FALLBACK" | "CUSTOM_EDITED";
  isEdited: boolean;
};

function InterviewAssessmentContent() {
  const params = useParams();
  const interviewId = typeof params?.id === "string" ? params.id : "";

  // [SWAP WITH DEV-04]: Remove this mock user switcher once DEV-04 Auth Context is ready.
  const [mockUser, setMockUser] = useState({
    id: "panelist-1",
    role: "INTERVIEWER",
    name: "Kasun Perera",
  });

  // Page Data State
  const [loading, setLoading] = useState(true);
  const [interviewInfo, setInterviewInfo] = useState<any>(null);
  const [evaluationInfo, setEvaluationInfo] = useState<any>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);

  // Scorecard State
  const [scorecardId, setScorecardId] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
  const [ratings, setRatings] = useState<CompetencyRating[]>([]);
  const [skillGaps, setSkillGaps] = useState<SkillGapVerification[]>([]);
  const [recommendation, setRecommendation] = useState<string>("HIRE");
  const [finalComments, setFinalComments] = useState<string>("");

  // UI Alerts
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  const getHeaders = useCallback(
    () => ({
      "Content-Type": "application/json",
      "x-mock-user-id": mockUser.id,
      "x-mock-user-role": mockUser.role,
      "x-mock-user-name": mockUser.name,
    }),
    [mockUser]
  );

  // Load interview briefing, AI questions, skill gaps, and current panelist's scorecard
  const loadAssessmentData = useCallback(async () => {
    if (!interviewId) return;
    setLoading(true);
    setBanner(null);
    try {
      const res = await fetch(`${API_BASE}/interviews/${interviewId}/questions`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load interview assessment.");

      setInterviewInfo(data.interview);
      setEvaluationInfo(data.candidateEvaluation);
      setQuestions(data.questions || []);
      setUsedFallback(
        (data.questions || []).some((q: InterviewQuestion) => q.source === "BANK_FALLBACK")
      );

      if (data.myScorecard) {
        setScorecardId(data.myScorecard.id);
        setIsLocked(Boolean(data.myScorecard.isLocked));
        setSubmittedAt(data.myScorecard.submittedAt);
        setRatings(data.myScorecard.competencyRatings || []);
        setSkillGaps(data.myScorecard.skillGapVerifications || []);
        setRecommendation(data.myScorecard.recommendation || "HIRE");
        setFinalComments(data.myScorecard.finalComments || "");
      } else {
        setScorecardId(null);
        setIsLocked(false);
        setSubmittedAt(null);
        setRatings(
          (data.jobRequirements?.competenciesToAssess || []).map((comp: string) => ({
            competency: comp,
            rating: 3,
            justification: "",
          }))
        );
        setSkillGaps(
          (data.skillGaps || []).map((gap: any) => ({
            skillName: gap.skillName,
            severity: gap.severity,
            evidence: gap.evidence,
            status: "NOT_ASSESSED",
            notes: "",
          }))
        );
        setRecommendation("HIRE");
        setFinalComments("");
      }
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, [interviewId, getHeaders]);

  useEffect(() => {
    loadAssessmentData();
  }, [loadAssessmentData]);

  // Generate or regenerate interview questions
  const handleRegenerateQuestions = async () => {
    if (
      questions.length > 0 &&
      !window.confirm("Regenerating will replace current interview questions. Continue?")
    ) {
      return;
    }
    setAiLoading(true);
    setBanner(null);
    try {
      const res = await fetch(`${API_BASE}/interviews/${interviewId}/questions/regenerate`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ questionCount: 5 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Question generation failed.");

      setQuestions(data.questions || []);
      setUsedFallback(Boolean(data.usedFallback));
      setBanner({
        type: data.usedFallback ? "info" : "success",
        text: data.fallbackReason || data.message,
      });
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setAiLoading(false);
    }
  };

  // Save inline edit to a single question
  const handleSaveQuestionEdit = async (questionId: string) => {
    try {
      const res = await fetch(`${API_BASE}/interviews/${interviewId}/questions/${questionId}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ questionText: editingText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not update question.");

      setQuestions((prev) => prev.map((q) => (q.id === questionId ? data.data : q)));
      setEditingQuestionId(null);
      setBanner({ type: "success", text: "Interview question updated." });
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    }
  };

  // Save draft scorecard (POST new or PATCH existing)
  const saveDraftRequest = async (): Promise<string | null> => {
    const url = scorecardId
      ? `${API_BASE}/scorecards/${scorecardId}`
      : `${API_BASE}/interviews/${interviewId}/scorecards`;
    const method = scorecardId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: getHeaders(),
      body: JSON.stringify({
        competencyRatings: ratings,
        skillGapVerifications: skillGaps,
        recommendation,
        finalComments,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to save draft.");

    setScorecardId(data.data.id);
    return data.data.id;
  };

  const handleSaveDraft = async () => {
    if (isLocked) return;
    setSaving(true);
    setBanner(null);
    try {
      await saveDraftRequest();
      setBanner({ type: "success", text: "Draft scorecard saved successfully." });
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Confirm -> Save latest draft -> Permanently submit & lock
  const handleSubmitAndLock = async () => {
    if (isLocked) return;

    const confirmed = window.confirm(
      "Are you sure you want to submit? Your scorecard will be PERMANENTLY LOCKED and cannot be edited afterward."
    );
    if (!confirmed) return;

    setSaving(true);
    setBanner(null);
    try {
      const activeId = await saveDraftRequest();
      if (!activeId) return;

      const res = await fetch(`${API_BASE}/scorecards/${activeId}/submit`, {
        method: "POST",
        headers: getHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Submission failed.");

      setIsLocked(true);
      setSubmittedAt(data.data.submittedAt);
      setBanner({
        type: "success",
        text: "Scorecard permanently locked! You can now view Consolidated Panel Feedback.",
      });
    } catch (err: any) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500">
        Loading interview competency assessment...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* DEV-ONLY MOCK USER SWITCHER — Remove once DEV-04 Auth is integrated */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
        <span className="font-semibold text-amber-900">
          Testing Mode (Mock Auth — Swap with DEV-04):
        </span>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "panelist-1", role: "INTERVIEWER", name: "Kasun Perera" },
            { id: "panelist-2", role: "INTERVIEWER", name: "Dilani Fernando" },
            { id: "recruiter-1", role: "RECRUITER", name: "HR Recruiter" },
          ].map((u) => (
            <button
              key={u.id}
              onClick={() => setMockUser(u)}
              className={`px-2.5 py-1 rounded font-medium ${
                mockUser.id === u.id
                  ? "bg-amber-600 text-white"
                  : "bg-white border text-slate-700"
              }`}
            >
              {u.name} ({u.role})
            </button>
          ))}
        </div>
      </div>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Interview Competency Assessment — {interviewInfo?.candidateName || "Candidate"}
          </h1>
          <p className="text-sm text-slate-600">
            Round: {interviewInfo?.roundName || "--"} • AI Match Score (DEV-16):{" "}
            <strong>{evaluationInfo?.matchScore ?? "--"}%</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isLocked && (
            <span className="px-3 py-1.5 text-xs font-bold bg-emerald-100 text-emerald-800 rounded-full">
              LOCKED & SUBMITTED {submittedAt ? `(${new Date(submittedAt).toLocaleString()})` : ""}
            </span>
          )}
          <Link
            href={`/interviewer/interviews/${interviewId}/feedback-summary`}
            className="px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
          >
            View Consolidated Panel Feedback →
          </Link>
        </div>
      </div>

      {/* Status Alert Banner */}
      {banner && (
        <div
          className={`p-3 rounded-lg text-sm border ${
            banner.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : banner.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: AI-Generated Interview Questions & Inline Editor */}
        <section className="lg:col-span-5 bg-white border rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-800">AI Interview Questions</h2>
              <p className="text-xs text-slate-500">Tailored to job skills & verified skill gaps</p>
            </div>
            <button
              onClick={handleRegenerateQuestions}
              disabled={aiLoading}
              className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {aiLoading ? "Generating..." : questions.length ? "Regenerate" : "Generate Questions"}
            </button>
          </div>

          {usedFallback && (
            <div className="p-2.5 text-xs bg-amber-50 border border-amber-200 text-amber-800 rounded-lg">
              Static Fallback Mode Active: Showing pre-approved competency bank questions.
            </div>
          )}

          {questions.length === 0 ? (
            <div className="p-6 text-center border-2 border-dashed rounded-lg text-sm text-slate-500">
              No interview questions yet. Click <strong>Generate Questions</strong> to create a tailored question set.
            </div>
          ) : (
            <div className="space-y-3">
              {questions.map((q, i) => (
                <div key={q.id} className="p-3.5 border rounded-lg bg-slate-50 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                    <span className="font-semibold text-indigo-700">
                      Q{i + 1} • {q.category}
                      {q.targetSkillGap ? ` (${q.targetSkillGap})` : ""}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-medium">
                      {q.source}
                    </span>
                  </div>

                  {editingQuestionId === q.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        rows={3}
                        className="w-full p-2 text-sm border rounded bg-white"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveQuestionEdit(q.id)}
                          className="px-3 py-1 text-xs bg-emerald-600 text-white rounded"
                        >
                          Save Edit
                        </button>
                        <button
                          onClick={() => setEditingQuestionId(null)}
                          className="px-3 py-1 text-xs border rounded bg-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-slate-800 font-medium">{q.questionText}</p>
                      {q.expectedRubric && (
                        <p className="text-xs text-slate-600">
                          <strong>Look for:</strong> {q.expectedRubric}
                        </p>
                      )}
                      {q.evidenceUsed && (
                        <p className="text-[11px] text-slate-500">
                          <em>Evidence: {q.evidenceUsed}</em>
                        </p>
                      )}
                      <button
                        onClick={() => {
                          setEditingQuestionId(q.id);
                          setEditingText(q.questionText);
                        }}
                        className="text-xs text-indigo-600 hover:underline font-medium"
                      >
                        Edit Question
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: Structured Scorecard, Skill Gap Verification & Recommendation */}
        <section className="lg:col-span-7 bg-white border rounded-xl p-5 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-800">
              {isLocked ? "Locked Interview Scorecard (Read-Only)" : "Structured Interview Scorecard"}
            </h2>
            <span className="text-xs text-slate-500">Scale: 1 (Poor) – 5 (Exceptional)</span>
          </div>

          {/* 1. Competency Ratings & Mandatory Justifications */}
          <div className="space-y-3">
            {ratings.map((item, idx) => (
              <div key={item.competency} className="p-3.5 border rounded-lg space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-slate-800">{item.competency}</label>
                  <select
                    disabled={isLocked}
                    value={item.rating}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRatings((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, rating: val } : r))
                      );
                    }}
                    className="border rounded-md px-2.5 py-1 text-sm font-medium disabled:bg-slate-100"
                  >
                    <option value={1}>1 - Does Not Meet</option>
                    <option value={2}>2 - Partially Meets</option>
                    <option value={3}>3 - Meets Expectations</option>
                    <option value={4}>4 - Exceeds Expectations</option>
                    <option value={5}>5 - Exceptional</option>
                  </select>
                </div>
                <textarea
                  disabled={isLocked}
                  value={item.justification}
                  onChange={(e) => {
                    const text = e.target.value;
                    setRatings((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, justification: text } : r))
                    );
                  }}
                  placeholder="Required: Provide concrete interview observations justifying this score (min 5 chars)..."
                  rows={2}
                  className="w-full p-2 text-sm border rounded-md disabled:bg-slate-100"
                />
              </div>
            ))}
          </div>

          {/* 2. Skill Gap Verification Section (Evidence from DEV-17) */}
          <div className="border-t pt-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-800">
              Skill Gap Verification (From AI Skill Gap Report — DEV-17)
            </h3>
            {skillGaps.map((gap, idx) => (
              <div key={gap.skillName} className="p-3 border rounded-lg bg-slate-50 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold text-slate-800">{gap.skillName}</span>
                    <span className="ml-2 px-2 py-0.5 text-xs rounded bg-rose-100 text-rose-800">
                      {gap.severity}
                    </span>
                  </div>
                  <select
                    disabled={isLocked}
                    value={gap.status}
                    onChange={(e) => {
                      const status = e.target.value as SkillGapVerification["status"];
                      setSkillGaps((prev) =>
                        prev.map((g, i) => (i === idx ? { ...g, status } : g))
                      );
                    }}
                    className="border rounded px-2 py-1 text-xs font-medium bg-white disabled:bg-slate-100"
                  >
                    <option value="NOT_ASSESSED">Not Assessed</option>
                    <option value="VERIFIED">Verified (Candidate Proved Skill)</option>
                    <option value="STILL_A_GAP">Confirmed Skill Gap</option>
                  </select>
                </div>
                {gap.evidence && <p className="text-xs text-slate-600">CV Evidence: {gap.evidence}</p>}
                <input
                  type="text"
                  disabled={isLocked}
                  value={gap.notes}
                  onChange={(e) => {
                    const notes = e.target.value;
                    setSkillGaps((prev) =>
                      prev.map((g, i) => (i === idx ? { ...g, notes } : g))
                    );
                  }}
                  placeholder="Brief verification note..."
                  className="w-full p-1.5 text-xs border rounded bg-white disabled:bg-slate-100"
                />
              </div>
            ))}
          </div>

          {/* 3. Interview Recommendation & Final Comments */}
          <div className="border-t pt-4 space-y-3">
            <label className="block text-sm font-bold text-slate-800">
              Final Hiring Recommendation
            </label>
            <select
              disabled={isLocked}
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              className="w-full border rounded-lg p-2.5 text-sm font-medium disabled:bg-slate-100"
            >
              <option value="STRONG_HIRE">Strong Hire</option>
              <option value="HIRE">Hire</option>
              <option value="NO_HIRE">No Hire</option>
              <option value="STRONG_NO_HIRE">Strong No Hire</option>
            </select>

            <textarea
              disabled={isLocked}
              value={finalComments}
              onChange={(e) => setFinalComments(e.target.value)}
              placeholder="Overall strengths, concerns, and summary feedback for the hiring manager..."
              rows={3}
              className="w-full p-2.5 text-sm border rounded-lg disabled:bg-slate-100"
            />
          </div>

          {/* 4. Action Buttons (Hidden once locked) */}
          {!isLocked && (
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSaveDraft}
                disabled={saving}
                className="flex-1 py-2.5 border border-slate-300 rounded-lg text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Draft"}
              </button>
              <button
                onClick={handleSubmitAndLock}
                disabled={saving}
                className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
              >
                Submit & Permanently Lock
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function InterviewAssessmentPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500">
          Loading interview competency assessment...
        </div>
      }
    >
      <InterviewAssessmentContent />
    </Suspense>
  );
}