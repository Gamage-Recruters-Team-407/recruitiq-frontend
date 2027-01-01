// src/app/interviewer/questions/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { UnifiedDashboardLayout } from "@/components/layouts/UnifiedDashboardLayout";
import { DEV21_API_BASE, DEMO_USERS, buildDev21Headers } from "@/features/scorecards/utils/dev21Auth";

export default function InterviewerQuestionsPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${DEV21_API_BASE}/scorecards/me`, {
          headers: buildDev21Headers(DEMO_USERS[0]),
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok) setQuestions(data.recentQuestions || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <UnifiedDashboardLayout role="interviewer">
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Interview Questions Library</h1>
          <p className="text-sm text-slate-600">
            Generated, fallback, and edited questions across your assigned interviews.
          </p>
        </div>
        <Link
          href="/interviewer/interviews/int-dev21-001"
          className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Generate / Edit Questions →
        </Link>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-500">Loading generated questions...</div>
      ) : questions.length === 0 ? (
        <div className="p-8 text-center border-2 border-dashed rounded-xl text-sm text-slate-500">
          No generated interview questions yet. Open an interview to generate tailored questions.
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q.id} className="p-4 bg-white border rounded-xl shadow-sm space-y-1.5">
              <div className="flex flex-wrap items-center justify-between text-xs">
                <span className="font-semibold text-indigo-700">
                  {q.category} {q.targetSkillGap ? `• Target Skill: ${q.targetSkillGap}` : ""}
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {q.source}
                  </span>
                  <Link
                    href={`/interviewer/interviews/${q.interviewId}`}
                    className="text-indigo-600 hover:underline font-medium"
                  >
                    Open Interview ({q.interviewId})
                  </Link>
                </div>
              </div>
              <p className="text-sm font-medium text-slate-900">{q.questionText}</p>
              {q.expectedRubric && (
                <p className="text-xs text-slate-600">
                  <strong>Rubric:</strong> {q.expectedRubric}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
    </UnifiedDashboardLayout>
  );
}