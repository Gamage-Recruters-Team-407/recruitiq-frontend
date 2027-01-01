// src/app/interviewer/interviews/[id]/feedback-summary/page.tsx
"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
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

function ConsolidatedFeedbackSummaryContent() {
  const params = useParams<{ id: string }>();
  const interviewId = String(params?.id || "int-dev21-001");

  const [mockUser, setMockUser] = useState<MockUser>(DEMO_USERS[0]);
  const [hasLiveAuth, setHasLiveAuth] = useState(false);

  const [loading, setLoading] = useState(true);
  const [privacyBlockedMessage, setPrivacyBlockedMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<any>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setPrivacyBlockedMessage(null);
    setError(null);
    try {
      const res = await fetch(`${DEV21_API_BASE}/interviews/${interviewId}/feedback-summary`, {
        headers: buildDev21Headers(mockUser),
        credentials: "include",
      });
      const data = await res.json();

      if (res.status === 403 && data?.canViewPeerFeedback === false) {
        setPrivacyBlockedMessage(
          data.message ||
            "Independent Assessment Control: Submit your own interview scorecard before viewing peer feedback."
        );
        setSummary(null);
        return;
      }

      if (!res.ok) {
        setError(data?.message || "Failed to load panel feedback summary.");
        return;
      }

      setSummary(data);
    } catch {
      setError("Could not connect to backend API. Ensure backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  }, [interviewId, mockUser]);

  useEffect(() => {
    setHasLiveAuth(Boolean(detectLiveJwtToken()));
    loadSummary();
  }, [loadSummary]);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {!hasLiveAuth && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
          <span className="font-semibold text-amber-900">
            Testing Mode (Switch panelists to verify 403 Independent Assessment Control):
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

      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            Consolidated Panel Feedback • {interviewId}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            {summary?.interview?.candidateName
              ? `${summary.interview.candidateName} — ${summary.interview.roundName}`
              : "Interview Panel Summary"}
          </h1>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/interviewer/interviews/${interviewId}`}
            className="px-3.5 py-2 text-xs font-semibold border rounded-lg hover:bg-slate-50"
          >
            ← Back to Assessment
          </Link>
          <Link
            href="/interviewer/feedback"
            className="px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
          >
            All Interviews
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-500">Loading panel feedback summary...</div>
      ) : privacyBlockedMessage ? (
        <div className="p-8 bg-amber-50 border-2 border-amber-200 rounded-xl text-center space-y-4">
          <div className="text-lg font-bold text-amber-900">Peer Feedback Locked</div>
          <p className="text-sm text-amber-800 max-w-xl mx-auto">{privacyBlockedMessage}</p>
          <Link
            href={`/interviewer/interviews/${interviewId}`}
            className="inline-block px-5 py-2.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Complete & Submit My Scorecard →
          </Link>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">{error}</div>
      ) : !summary || summary.totalSubmitted === 0 ? (
        <div className="p-8 text-center border-2 border-dashed rounded-xl text-sm text-slate-500">
          No finalized scorecards have been submitted for this interview yet.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-white border rounded-xl shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase">Aggregated Overall Score</div>
              <div className="text-3xl font-bold text-indigo-600 mt-1">
                {summary.aggregatedOverallScore} <span className="text-base text-slate-400">/ 5.00</span>
              </div>
            </div>
            <div className="p-5 bg-white border rounded-xl shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase">Panelists Submitted</div>
              <div className="text-3xl font-bold text-slate-900 mt-1">
                {summary.totalSubmitted} / {summary.totalAssignedPanelists}
              </div>
            </div>
            <div className="p-5 bg-white border rounded-xl shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase">Recommendation Breakdown</div>
              <div className="flex flex-wrap gap-2 mt-2">
                {Object.entries(summary.recommendationBreakdown || {}).map(([rec, count]) => (
                  <span key={rec} className="px-2.5 py-1 text-xs font-bold rounded-full bg-slate-100 text-slate-800">
                    {rec.replace(/_/g, " ")}: {String(count)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Competency Averages */}
          <div className="p-5 bg-white border rounded-xl shadow-sm space-y-3">
            <h2 className="text-base font-bold text-slate-900">Competency Averages Across Panel</h2>
            <div className="space-y-3">
              {(summary.competencyAverages || []).map((c: any) => (
                <div key={c.competency} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{c.competency}</span>
                    <span>{c.averageRating} / 5</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${Math.min(100, (c.averageRating / 5) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Individual Submitted Scorecards */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">Individual Panelist Scorecards</h2>
            {(summary.scorecards || []).map((sc: any) => (
              <div key={sc.id} className="p-5 bg-white border rounded-xl shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <div className="font-bold text-slate-900">{sc.panelistName}</div>
                    <div className="text-xs text-slate-500">
                      {sc.panelistRoleTitle} • Submitted{" "}
                      {sc.submittedAt ? new Date(sc.submittedAt).toLocaleString() : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-indigo-50 text-indigo-700">
                      Score: {sc.overallScore} / 5
                    </span>
                    <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800">
                      {sc.recommendation?.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(sc.competencyRatings || []).map((r: any, idx: number) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-lg text-xs space-y-1">
                      <div className="flex justify-between font-semibold text-slate-900">
                        <span>{r.competency}</span>
                        <span>{r.rating} / 5</span>
                      </div>
                      <p className="text-slate-600">{r.justification}</p>
                    </div>
                  ))}
                </div>

                {sc.finalComments && (
                  <div className="text-xs text-slate-700 pt-1">
                    <strong>Final Comments:</strong> {sc.finalComments}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ConsolidatedFeedbackSummaryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading panel feedback summary...</div>}>
      <UnifiedDashboardLayout role="interviewer">
        <ConsolidatedFeedbackSummaryContent />
      </UnifiedDashboardLayout>
    </Suspense>
  );
}