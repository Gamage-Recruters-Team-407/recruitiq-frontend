// src/app/interviewer/scorecards/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { UnifiedDashboardLayout } from "@/components/layouts/UnifiedDashboardLayout";
import {
  DEV21_API_BASE,
  DEMO_USERS,
  buildDev21Headers,
  detectLiveJwtToken,
} from "@/features/scorecards/utils/dev21Auth";

export default function InterviewerScorecardsListPage() {
  const [mockUser, setMockUser] = useState(DEMO_USERS[0]);
  const [hasLiveAuth, setHasLiveAuth] = useState(false);
  const [scorecards, setScorecards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setHasLiveAuth(Boolean(detectLiveJwtToken()));
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${DEV21_API_BASE}/scorecards/me`, {
          headers: buildDev21Headers(mockUser),
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok) setScorecards(data.scorecards || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [mockUser]);

  return (
    <UnifiedDashboardLayout role="interviewer">
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {!hasLiveAuth && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
          <span className="font-semibold text-amber-900">Testing Mode (Auto-hides when DEV-04 Login is active):</span>
          <div className="flex gap-2">
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                onClick={() => setMockUser(u)}
                className={`px-2.5 py-1 rounded font-medium ${
                  mockUser.id === u.id ? "bg-amber-600 text-white" : "bg-white border text-slate-700"
                }`}
              >
                {u.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Interview Scorecards</h1>
          <p className="text-sm text-slate-600">Manage draft assessments and view permanently locked submissions.</p>
        </div>
        <Link
          href="/interviewer/interviews/int-dev21-001"
          className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Open Active Interview Assessment →
        </Link>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-500">Loading scorecards...</div>
      ) : scorecards.length === 0 ? (
        <div className="p-8 text-center border-2 border-dashed rounded-xl space-y-3">
          <p className="text-sm text-slate-600">No scorecards saved yet for this panelist.</p>
          <Link
            href="/interviewer/interviews/int-dev21-001"
            className="inline-block px-4 py-2 text-sm bg-slate-900 text-white rounded-lg"
          >
            Start Scorecard for Interview int-dev21-001
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scorecards.map((sc) => (
            <div key={sc.id} className="p-5 bg-white border rounded-xl shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Interview: {sc.interviewId}</span>
                <span
                  className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                    sc.isLocked ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {sc.isLocked ? "LOCKED" : "DRAFT"}
                </span>
              </div>
              <div className="text-sm text-slate-600">
                Overall Score: <strong>{sc.overallScore ?? "--"} / 5</strong> • Recommendation:{" "}
                <strong>{sc.recommendation ? sc.recommendation.replace(/_/g, " ") : "Pending"}</strong>
              </div>
              <div className="flex gap-2 pt-2">
                <Link
                  href={`/interviewer/interviews/${sc.interviewId}`}
                  className="px-3 py-1.5 text-xs font-semibold border rounded-lg hover:bg-slate-50"
                >
                  {sc.isLocked ? "View Locked Scorecard" : "Continue Draft"}
                </Link>
                <Link
                  href={`/interviewer/interviews/${sc.interviewId}/feedback-summary`}
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                >
                  Panel Summary
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
    </UnifiedDashboardLayout>
  );
}