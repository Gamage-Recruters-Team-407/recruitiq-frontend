// src/app/interviewer/interviews/[id]/feedback-summary/page.tsx
"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function ConsolidatedPanelFeedbackContent() {
  const params = useParams();
  const interviewId = typeof params?.id === "string" ? params.id : "";

  // [SWAP WITH DEV-04]: Remove mock user switcher and use real logged-in JWT user
  const [mockUser, setMockUser] = useState({
    id: "panelist-1",
    role: "INTERVIEWER",
    name: "Kasun Perera",
  });

  const [loading, setLoading] = useState(true);
  const [privacyBlocked, setPrivacyBlocked] = useState(false);
  const [privacyMessage, setPrivacyMessage] = useState("");
  const [summary, setSummary] = useState<any>(null);
  const [error, setError] = useState("");

  const loadSummary = useCallback(async () => {
    if (!interviewId) return;
    setLoading(true);
    setPrivacyBlocked(false);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/interviews/${interviewId}/feedback-summary`, {
        headers: {
          "x-mock-user-id": mockUser.id,
          "x-mock-user-role": mockUser.role,
          "x-mock-user-name": mockUser.name,
        },
      });
      const data = await res.json();

      // Independent Panel Privacy Block (HTTP 403)
      if (res.status === 403 && data.canViewPeerFeedback === false) {
        setPrivacyBlocked(true);
        setPrivacyMessage(data.message);
        setSummary(null);
        return;
      }

      if (!res.ok) throw new Error(data.message || "Failed to load panel feedback.");
      setSummary(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [interviewId, mockUser]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* DEV-ONLY MOCK USER SWITCHER — Remove once DEV-04 Auth is integrated */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
        <span className="font-semibold text-amber-900">
          Test Independent Privacy Rule (Switch User):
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

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Consolidated Panel Feedback & Results Summary
          </h1>
          <p className="text-sm text-slate-500">Interview ID: {interviewId}</p>
        </div>
        <Link
          href={`/interviewer/interviews/${interviewId}`}
          className="px-4 py-2 text-sm border rounded-lg hover:bg-slate-50 font-medium"
        >
          ← Back to My Scorecard
        </Link>
      </div>

      {loading && <div className="p-8 text-center text-slate-500">Loading panel summary...</div>}
      {error && <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* PRIVACY LOCK SCREEN */}
      {!loading && privacyBlocked && (
        <div className="p-8 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl text-center space-y-4">
          <div className="text-lg font-bold text-slate-800">Peer Feedback Is Locked</div>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">{privacyMessage}</p>
          <Link
            href={`/interviewer/interviews/${interviewId}`}
            className="inline-block px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700"
          >
            Complete & Submit My Scorecard
          </Link>
        </div>
      )}

      {/* CONSOLIDATED RESULTS SUMMARY */}
      {!loading && !privacyBlocked && summary && (
        <div className="space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-white border rounded-xl shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase">
                Aggregated Panel Rating
              </div>
              <div className="text-3xl font-bold text-indigo-600 mt-1">
                {summary.aggregatedOverallScore !== null
                  ? `${summary.aggregatedOverallScore} / 5.0`
                  : "Pending"}
              </div>
            </div>

            <div className="p-5 bg-white border rounded-xl shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase">
                Scorecards Submitted
              </div>
              <div className="text-3xl font-bold text-slate-900 mt-1">
                {summary.totalSubmitted} / {summary.totalAssignedPanelists}
              </div>
            </div>

            <div className="p-5 bg-white border rounded-xl shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase">
                Recommendation Breakdown
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {Object.keys(summary.recommendationBreakdown || {}).length === 0 ? (
                  <span className="text-sm text-slate-400">No submissions yet</span>
                ) : (
                  Object.entries(summary.recommendationBreakdown).map(([rec, count]: any) => (
                    <span
                      key={rec}
                      className="px-2.5 py-1 text-xs font-bold rounded bg-slate-100 text-slate-800"
                    >
                      {rec.replace(/_/g, " ")}: {count}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Competency-Wise Averages */}
          {summary.competencyAverages?.length > 0 && (
            <div className="p-5 bg-white border rounded-xl shadow-sm space-y-3">
              <h2 className="text-base font-bold text-slate-800">Competency-Wise Panel Averages</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {summary.competencyAverages.map((c: any) => (
                  <div
                    key={c.competency}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <span className="text-sm font-medium text-slate-700">{c.competency}</span>
                    <span className="text-sm font-bold text-indigo-700">
                      {c.averageRating} / 5
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Individual Locked Panelist Evaluations */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-800">Individual Panelist Evaluations</h2>
            {summary.scorecards.length === 0 ? (
              <p className="text-sm text-slate-500">
                No panelists have submitted locked scorecards yet.
              </p>
            ) : (
              summary.scorecards.map((sc: any) => (
                <div key={sc.id} className="p-5 bg-white border rounded-xl shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                    <div>
                      <span className="font-bold text-slate-900">{sc.panelistName}</span>
                      <span className="ml-2 text-xs text-slate-500">({sc.panelistRoleTitle})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-indigo-700">
                        Score: {sc.overallScore}/5
                      </span>
                      <span className="px-2.5 py-1 text-xs font-bold rounded bg-emerald-100 text-emerald-800">
                        {sc.recommendation?.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {(sc.competencyRatings || []).map((r: any) => (
                      <div key={r.competency} className="p-2.5 bg-slate-50 rounded text-xs">
                        <div className="font-semibold text-slate-800">
                          {r.competency}: {r.rating}/5
                        </div>
                        <p className="text-slate-600 mt-0.5">{r.justification}</p>
                      </div>
                    ))}
                  </div>

                  {sc.skillGapVerifications?.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {sc.skillGapVerifications.map((g: any) => (
                        <span
                          key={g.skillName}
                          className="px-2.5 py-1 text-[11px] font-medium rounded bg-indigo-50 text-indigo-800 border border-indigo-100"
                        >
                          {g.skillName}: {g.status.replace(/_/g, " ")}
                          {g.notes ? ` — ${g.notes}` : ""}
                        </span>
                      ))}
                    </div>
                  )}

                  {sc.finalComments && (
                    <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded">
                      <strong>Summary Notes:</strong> {sc.finalComments}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ConsolidatedPanelFeedbackPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-slate-500">Loading panel summary...</div>}
    >
      <ConsolidatedPanelFeedbackContent />
    </Suspense>
  );
}