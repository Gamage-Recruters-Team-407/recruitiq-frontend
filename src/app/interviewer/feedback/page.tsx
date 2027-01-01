// src/app/interviewer/feedback/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { UnifiedDashboardLayout } from "@/components/layouts/UnifiedDashboardLayout";
import { DEV21_API_BASE, DEMO_USERS, buildDev21Headers } from "@/features/scorecards/utils/dev21Auth";

export default function InterviewerFeedbackIndexPage() {
  const [interviewIds, setInterviewIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${DEV21_API_BASE}/scorecards/me`, {
          headers: buildDev21Headers(DEMO_USERS[0]),
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok) {
          const ids = Array.from(
            new Set<string>([
              "int-dev21-001",
              ...(data.scorecards || []).map((s: any) => s.interviewId),
            ])
          );
          setInterviewIds(ids);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <UnifiedDashboardLayout role="interviewer">
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-slate-900">Consolidated Panel Feedback</h1>
        <p className="text-sm text-slate-600">
          Select an interview to inspect aggregated panel ratings (unlocked after submitting your own scorecard).
        </p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-500">Loading interviews...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {interviewIds.map((id) => (
            <div key={id} className="p-5 bg-white border rounded-xl shadow-sm flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">{id}</div>
                <div className="text-xs text-slate-500">Panel feedback & recommendation summary</div>
              </div>
              <Link
                href={`/interviewer/interviews/${id}/feedback-summary`}
                className="px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                Open Summary →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
    </UnifiedDashboardLayout>
  );
}