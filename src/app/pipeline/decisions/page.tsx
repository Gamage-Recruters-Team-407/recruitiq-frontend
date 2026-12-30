'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePipeline } from '@/modules/pipeline/PipelineContext';

export default function ConsolidatedHiringDecisionPage() {
  const {
    selectedJob,
    jobApplications,
    approveFinalDecision,
    markSilverMedalist,
    addToast,
  } = usePipeline();

  const finalists = useMemo(
    () =>
      jobApplications
        .filter((a) =>
          [
            'INTERVIEW_COMPLETED',
            'TECHNICAL_ASSESSMENT',
            'OFFER_EXTENDED',
          ].includes(a.currentStage)
        )
        .sort((a, b) => (b.panelRating ?? 0) - (a.panelRating ?? 0))
        .slice(0, 3),
    [jobApplications]
  );

  const [selectedFinalistId, setSelectedFinalistId] = useState<string>(
    finalists[0]?.id ?? ''
  );
  const selectedFinalist =
    finalists.find((f) => f.id === selectedFinalistId) ?? finalists[0];

  const [recommendation, setRecommendation] = useState(
    'Approve for Offer (Recommend Hire)'
  );
  const [roleGradeStart, setRoleGradeStart] = useState('');
  const [rationale, setRationale] = useState('');

  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [includeScorecards, setIncludeScorecards] = useState(true);

  const remainingHeadcount = Math.max(
    0,
    selectedJob.targetHeadcount - selectedJob.filledHeadcount
  );

  const handleConfirmApprove = () => {
    if (!selectedFinalist) return;
    const parts = roleGradeStart.split('•');
    approveFinalDecision({
      applicationId: selectedFinalist.id,
      recommendation,
      roleGrade: parts[0]?.trim() || '',
      proposedStart:
        parts[1]?.replace(/Target Start:/i, '').trim() || '',
      rationale,
    });
    setApproveModalOpen(false);
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            RecruitIQ / Final Decision &amp; Audit / Hiring Decision Interface
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Consolidated Hiring Decision Interface
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700">
            {selectedJob.code} • Remaining Open Headcount: {remainingHeadcount}{' '}
            of {selectedJob.targetHeadcount}
          </span>
          <Link
            href="/pipeline/offers"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
          >
            Go to Offer Management
          </Link>
        </div>
      </div>

      {/* Consolidated AI + Human Panel Separation Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-purple-200/80 border-l-4 border-l-purple-600 bg-[#F3EFFF]/80 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-700">
          <strong className="text-purple-900">
            Consolidated AI + Human Panel Separation:
          </strong>{' '}
          Pre-interview AI screening metrics and post-interview human panel
          ratings are displayed in distinct sections so hiring panels never
          conflate automated resume analysis with live interview performance.
        </p>
        <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
          All Panel Scorecards Unlocked
        </span>
      </div>

      {/* Finalist Decision Comparison Matrix */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Finalist Decision Comparison — Interview Completed Pool
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Comparing final candidates for {selectedJob.title} (
              {selectedJob.code})
            </p>
          </div>
          <button
            type="button"
            onClick={() => setExportModalOpen(true)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Export Executive Brief (PDF)
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold tracking-wider text-slate-500">
                <th className="w-56 py-3 pr-4">EVALUATION DIMENSION</th>
                {finalists.map((f, idx) => {
                  const isHighlighted = selectedFinalist?.id === f.id;
                  return (
                  <th
                    key={f.id}
                    onClick={() => f.panelRating && setSelectedFinalistId(f.id)}
                    className={`px-4 py-3 transition-colors ${
                      isHighlighted ? 'rounded-t-xl bg-blue-50/60' : ''
                    } ${f.panelRating ? 'cursor-pointer hover:text-blue-700' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-slate-900">
                        {idx + 1}. {f.candidateName.toUpperCase()} (
                        {f.candidateCode})
                      </span>
                      {idx === 0 && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                          TOP FINALIST
                        </span>
                      )}
                    </div>
                  </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Part A Banner */}
              <tr className="bg-blue-50/60">
                <td
                  colSpan={finalists.length + 1}
                  className="px-3 py-2 text-xs font-bold tracking-wider text-blue-800"
                >
                  PART A — PRE-INTERVIEW AI SCREENING INSIGHTS (ADVISORY)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-800">
                  AI Semantic Match Score
                </td>
                {finalists.map((f) => (
                  <td
                    key={f.id}
                    className={`px-4 py-3.5 ${
                      selectedFinalist?.id === f.id ? 'bg-blue-50/45' : ''
                    }`}
                  >
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">
                      {f.matchScore.toFixed(1)}% Strong Fit
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-800">
                  Role Readiness &amp; Gaps
                </td>
                {finalists.map((f) => (
                  <td
                    key={f.id}
                    className={`px-4 py-3.5 text-slate-700 ${
                      selectedFinalist?.id === f.id ? 'bg-blue-50/45' : ''
                    }`}
                  >
                    <span className="font-bold text-slate-900">
                      {f.readinessScore}%{' '}
                      {f.readinessTier === 'ROLE_READY'
                        ? 'Role Ready'
                        : 'Near Ready'}
                    </span>{' '}
                    ({f.criticalGaps} Crit, {f.moderateGaps} Mod)
                  </td>
                ))}
              </tr>

              {/* Part B Banner */}
              <tr className="bg-emerald-50/60">
                <td
                  colSpan={finalists.length + 1}
                  className="px-3 py-2 text-xs font-bold tracking-wider text-emerald-800"
                >
                  PART B — POST-INTERVIEW HUMAN PANEL SCORECARDS
                </td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-800">
                  Aggregated Panel Rating (1–5)
                </td>
                {finalists.map((f, idx) => (
                  <td
                    key={f.id}
                    className={`px-4 py-3.5 ${
                      selectedFinalist?.id === f.id ? 'bg-blue-50/45' : ''
                    }`}
                  >
                    {f.panelRating ? (
                      <span
                        className={`text-sm font-bold ${
                          idx === 0 ? 'text-blue-700' : 'text-slate-900'
                        }`}
                      >
                        {f.panelRating.toFixed(1)} / 5.0{' '}
                        <span className="text-xs font-normal text-slate-500">
                          ({f.panelScorecardsSubmitted}/{f.panelScorecardsTotal}{' '}
                          submitted)
                        </span>
                      </span>
                    ) : (
                      <span className="text-slate-400">Not started</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-800">
                  Round 1: Technical Panel
                </td>
                {finalists.map((f) => (
                  <td
                    key={f.id}
                    className={`px-4 py-3.5 text-slate-600 ${
                      selectedFinalist?.id === f.id ? 'bg-blue-50/45' : ''
                    }`}
                  >
                    {f.round1Summary ?? 'Not started'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-800">
                  Round 2: Managerial / Behavioral
                </td>
                {finalists.map((f) => (
                  <td
                    key={f.id}
                    className={`px-4 py-3.5 text-slate-600 ${
                      selectedFinalist?.id === f.id ? 'bg-blue-50/45' : ''
                    }`}
                  >
                    {f.round2Summary ?? 'Not started'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-800">
                  Panel Recommendations
                </td>
                {finalists.map((f) => (
                  <td
                    key={f.id}
                    className={`px-4 py-3.5 ${
                      selectedFinalist?.id === f.id ? 'bg-blue-50/45' : ''
                    }`}
                  >
                    {f.panelRecommendations ? (
                      <div className="flex flex-wrap gap-1.5">
                        {f.panelRecommendations.map((rec) => (
                          <span
                            key={rec.label}
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              rec.tone === 'emerald'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {rec.label}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">Not started</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-800">
                  Live Skill-Gap Validation
                </td>
                {finalists.map((f) => (
                  <td
                    key={f.id}
                    className={`px-4 py-3.5 ${
                      selectedFinalist?.id === f.id ? 'bg-blue-50/45' : ''
                    }`}
                  >
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        f.liveProbeTone === 'emerald'
                          ? 'bg-emerald-50 text-emerald-700'
                          : f.liveProbeTone === 'amber'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {f.liveProbeTone === 'emerald'
                        ? '✓ DAX Gap: Mitigated / Stronger Than CV'
                        : f.liveProbeBadge ?? 'Not Assessed Yet'}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-800">
                  Action
                </td>
                {finalists.map((f) => {
                  const isChosen = selectedFinalist?.id === f.id;
                  return (
                    <td
                      key={f.id}
                      className={`px-4 py-3.5 ${
                        isChosen ? 'rounded-b-xl bg-blue-50/45' : ''
                      }`}
                    >
                      {isChosen ? (
                        <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-200">
                          Selected Below for Final Decision
                        </span>
                      ) : f.panelRating ? (
                        <button
                          type="button"
                          onClick={() => markSilverMedalist(f.id)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Keep as Silver Medalist
                        </button>
                      ) : (
                        <span className="text-slate-400">
                          In Tech Assessment
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom 2-column: Final Decision Form + Panelist Sign-Off Summary */}
      {selectedFinalist && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Final Decision Form */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Hiring Manager Final Decision —{' '}
                  {selectedFinalist.candidateName} (
                  {selectedFinalist.candidateCode})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Authorized Hiring Manager sign-off routed to HR Recruiter for
                  Offer Execution
                </p>
              </div>
              <span className="rounded-full bg-[#F3EFFF] px-3 py-1 text-xs font-bold text-purple-800">
                Audited Decision Record
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Final Hiring Recommendation{' '}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900"
                >
                  <option>Approve for Offer (Recommend Hire)</option>
                  <option>Hold as Silver Medalist</option>
                  <option>Do Not Proceed (Recommend Rejection)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Recommended Role Grade &amp; Start Target
                </label>
                <input
                  type="text"
                  value={roleGradeStart}
                  onChange={(e) => setRoleGradeStart(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700">
                Mandatory Decision Rationale &amp; Panel Synthesis{' '}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={rationale}
                onChange={(e) => setRationale(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-400">
                Locks interview scorecards against post-decision alteration
                (FR-INT-008)
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/pipeline/activity"
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  View Candidate Timeline
                </Link>
                <button
                  type="button"
                  onClick={() => setApproveModalOpen(true)}
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700"
                >
                  Approve &amp; Route to Offer Management
                </button>
              </div>
            </div>
          </section>

          {/* Panelist Sign-Off Summary */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-4">
            <h2 className="text-base font-bold text-slate-900">
              Panelist Sign-Off Summary
            </h2>
            <div className="mt-4 space-y-3">
              {(selectedFinalist.panelists ?? []).map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      {p.name} ({p.role})
                    </p>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {p.recommendation}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs italic text-slate-600">
                    &ldquo;{p.quote}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Modal: Approve for Offer? (13-09-approve-route-to-offer) */}
      {approveModalOpen && selectedFinalist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Approve for offer?
              </h2>
              <button
                type="button"
                onClick={() => setApproveModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <div className="mt-3 space-y-1 text-sm text-slate-700">
              <p className="font-medium">
                {selectedFinalist.candidateName} • panel{' '}
                {(selectedFinalist.panelRating ?? 4.6).toFixed(1)} / 5.0
              </p>
              <p>
                Target start:{' '}
                {roleGradeStart.split('•')[1]?.replace(/Target Start:/i, '').trim() ||
                  '01 Feb 2027'}
              </p>
            </div>
            <div className="mt-4 rounded-xl bg-[#F3EFFF] px-3.5 py-2.5 text-xs text-purple-900">
              Scorecards lock. HR issues the offer.
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setApproveModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmApprove}
                className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Approve &amp; Route
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Export Executive Brief PDF (16-09-export-executive-brief) */}
      {exportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-bold text-slate-900">Export PDF</h2>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Document
                </label>
                <input
                  type="text"
                  readOnly
                  value={`Executive brief • ${selectedJob.code}`}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-800"
                />
              </div>
              <label className="flex items-center gap-2.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={includeScorecards}
                  onChange={(e) => setIncludeScorecards(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Include panel scorecard summary
              </label>
              <div className="rounded-xl bg-[#F3EFFF] px-3.5 py-2.5 text-xs text-purple-900">
                Internal document. Share with care. Export logged to audit
                trail.
              </div>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setExportModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportModalOpen(false);
                    addToast({
                      title: 'Executive Brief exported',
                      description: `Executive_Brief_${selectedJob.code}.pdf downloaded and logged.`,
                      variant: 'success',
                    });
                  }}
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
