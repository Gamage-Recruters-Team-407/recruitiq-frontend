'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePipeline } from '@/modules/pipeline/PipelineContext';
import {
  formatMatchTierLabel,
  getStageConfig,
  REJECTION_REASON_OPTIONS,
} from '@/modules/pipeline/state-machine';
import {
  PipelineApplication,
  RejectionReasonCode,
} from '@/modules/pipeline/types';

export default function CandidateSelectionRejectionPage() {
  const { role, selectedJob, jobApplications, bulkAction, policySettings } =
    usePipeline();

  const isHiringManager = role === 'HIRING_MANAGER';

  // Active screening/shortlist/tech assessment queue
  const queueApps = useMemo(() => {
    return jobApplications
      .filter(
        (a) =>
          a.currentStage !== 'REJECTED' &&
          a.currentStage !== 'HIRED' &&
          a.currentStage !== 'WITHDRAWN' &&
          a.currentStage !== 'INTERVIEW_COMPLETED' &&
          a.currentStage !== 'OFFER_EXTENDED'
      )
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [jobApplications]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [rejectionTargetId, setRejectionTargetId] = useState<string>('');

  const [reasonCode, setReasonCode] = useState<RejectionReasonCode>(
    'CRITICAL_TECHNICAL_SKILL_GAP'
  );
  const [rationale, setRationale] = useState('');
  const [delayedDispatch, setDelayedDispatch] = useState(
    policySettings.delayedRejectionEnabled
  );
  const [releaseSkillGap, setReleaseSkillGap] = useState(
    policySettings.releaseSkillGapOnRejection
  );
  const [rejectModalApp, setRejectModalApp] =
    useState<PipelineApplication | null>(null);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === queueApps.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(queueApps.map((a) => a.id));
    }
  };

  const isRejectionSuggested = (app: PipelineApplication) =>
    app.daysInStage >= 10 || app.criticalGaps > 0;

  const rejectionTarget =
    queueApps.find((a) => a.id === rejectionTargetId) ??
    queueApps.find((a) => selectedIds.includes(a.id)) ??
    queueApps[0];

  const advanceCandidates = queueApps.filter(
    (a) =>
      selectedIds.includes(a.id) &&
      !isRejectionSuggested(a) &&
      a.criticalGaps === 0
  );

  const getCleanSubtitle = (app: PipelineApplication) => {
    if (!app.isPiiUnmasked) {
      return `Blind Mode • ${
        app.readinessTier === 'SIGNIFICANT_GAP'
          ? `Significant Gap (${app.readinessScore}%)`
          : `Near Ready (${app.readinessScore}%)`
      }`;
    }
    if (app.daysInStage >= 10) {
      return `${app.candidateCode} • ${app.daysInStage}d SLA Overdue`;
    }
    if (app.readinessTier === 'ROLE_READY') {
      return `${app.candidateCode} • Role Ready (${app.readinessScore}%)`;
    }
    return `${app.candidateCode} • Trainable (${app.readinessScore}%)`;
  };

  const handleAdvanceAction = (ids: string[]) => {
    if (ids.length === 0) return;
    bulkAction({
      applicationIds: ids,
      action: 'ADVANCE',
      targetStage: 'INTERVIEW_SCHEDULED',
      note: 'Selected for interview round via Selection & Rejection Queue.',
    });
    setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetIds = rejectionTarget
      ? [rejectionTarget.id]
      : selectedIds;
    if (targetIds.length === 0) return;
    bulkAction({
      applicationIds: targetIds,
      action: 'REJECT',
      reasonCode,
      note: rationale,
      delayedDispatch,
      releaseSkillGap,
    });
    setSelectedIds((prev) => prev.filter((id) => !targetIds.includes(id)));
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            RecruitIQ / Pipeline &amp; Shortlisting / Selection &amp;
            Standardized Rejection
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Candidate Selection &amp; Rejection
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-purple-200 bg-[#F3EFFF] px-4 py-1.5 text-xs font-semibold text-purple-800">
            HITL Enforced: Zero Unsupervised AI Rejection
          </span>
          <Link
            href="/pipeline"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
          >
            Back to Pipeline
          </Link>
        </div>
      </div>

      {/* Main 2-column layout (matches 08-candidate-selection-rejection-blue) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Queue Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs xl:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Applicant Review Queue — {selectedJob.code}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Select candidates to advance/recommend for interview or
                rejection. HR makes the final move.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-700">
                {selectedIds.length} Selected
              </span>
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={() =>
                  handleAdvanceAction(
                    advanceCandidates.length > 0
                      ? advanceCandidates.map((a) => a.id)
                      : selectedIds
                  )
                }
                className="rounded-xl bg-[#0D9488] px-4 py-1.5 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-teal-700 disabled:opacity-40"
              >
                {isHiringManager ? 'Recommend Advance' : 'Advance Selected'}
              </button>
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={() => {
                  const first = queueApps.find((a) =>
                    selectedIds.includes(a.id)
                  );
                  if (first) {
                    setRejectionTargetId(first.id);
                    setRejectModalApp(first);
                  }
                }}
                className="rounded-xl border border-red-200 bg-white px-4 py-1.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-40"
              >
                {isHiringManager ? 'Recommend Rejection' : 'Reject Selected'}
              </button>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold tracking-wider text-slate-400">
                  <th className="pb-3.5 pr-3">
                    <input
                      type="checkbox"
                      aria-label="Select all candidates"
                      checked={
                        queueApps.length > 0 &&
                        selectedIds.length === queueApps.length
                      }
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                  </th>
                  <th className="pb-3.5 px-3">CANDIDATE</th>
                  <th className="pb-3.5 px-3">MATCH SCORE</th>
                  <th className="pb-3.5 px-3">MANDATORY RATIO</th>
                  <th className="pb-3.5 px-3">CRITICAL GAPS</th>
                  <th className="pb-3.5 px-3">CURRENT STAGE</th>
                  <th className="pb-3.5 pl-3 text-right">QUICK DISPOSITION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {queueApps.map((app) => {
                  const isChecked = selectedIds.includes(app.id);
                  const suggestedReject = isRejectionSuggested(app);
                  const displayName = app.isPiiUnmasked
                    ? app.candidateName
                    : `Candidate ${app.candidateCode}`;

                  return (
                    <tr
                      key={app.id}
                      onClick={() => {
                        if (suggestedReject || app.criticalGaps > 0) {
                          setRejectionTargetId(app.id);
                        }
                      }}
                      className={`transition-colors ${
                        suggestedReject
                          ? 'bg-red-50/55 hover:bg-red-50/80'
                          : isChecked
                            ? 'bg-slate-50/70 hover:bg-slate-50'
                            : 'hover:bg-slate-50/60'
                      }`}
                    >
                      <td className="py-4 pr-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelect(app.id)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600"
                        />
                      </td>

                      <td className="py-4 px-3">
                        <p className="font-bold text-slate-900">
                          {displayName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {getCleanSubtitle(app)}
                        </p>
                      </td>

                      <td className="py-4 px-3">
                        <span
                          className={`inline-flex flex-col items-center rounded-2xl px-3 py-1.5 text-xs font-bold leading-tight ${
                            app.matchScore >= 80
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
                              : app.matchScore >= 65
                                ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/70'
                                : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
                          }`}
                        >
                          <span>{app.matchScore.toFixed(1)}%</span>
                          <span>{formatMatchTierLabel(app.matchScore)}</span>
                        </span>
                      </td>

                      <td className="py-4 px-3 text-xs font-semibold text-slate-700">
                        {app.mandatorySkillsMet} / {app.mandatorySkillsTotal}
                      </td>

                      <td className="py-4 px-3">
                        {app.criticalGaps > 0 ? (
                          <span className="inline-flex rounded-full bg-red-100/80 px-3 py-1 text-xs font-bold text-red-700">
                            {app.criticalGaps} Critical
                          </span>
                        ) : app.moderateGaps > 0 && suggestedReject ? (
                          <span className="inline-flex rounded-full bg-amber-100/80 px-3 py-1 text-xs font-bold text-amber-800">
                            {app.moderateGaps} Mod Gap
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                            0 Critical
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-3">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            app.currentStage === 'AI_SCREENED'
                              ? 'bg-purple-50 text-purple-700'
                              : app.currentStage === 'SHORTLISTED'
                                ? 'bg-teal-50 text-teal-700'
                                : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {getStageConfig(app.currentStage).shortLabel}
                        </span>
                      </td>

                      <td className="py-4 pl-3 text-right">
                        {suggestedReject ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setRejectionTargetId(app.id);
                              setRejectModalApp(app);
                            }}
                            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                          >
                            Rejection Suggested
                          </button>
                        ) : app.criticalGaps > 0 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setRejectionTargetId(app.id);
                              setRejectModalApp(app);
                            }}
                            className="rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                          >
                            {isHiringManager ? 'Recommend Rejection' : 'Reject'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAdvanceAction([app.id]);
                            }}
                            className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-2xs hover:bg-blue-700"
                          >
                            {isHiringManager
                              ? 'Recommend Interview'
                              : 'Move to Interview'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Bottom Green Selection & Interview Shortlist Action Banner */}
          {advanceCandidates.length > 0 && (
            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-slate-700">
                <p className="font-bold text-emerald-800">
                  Selection &amp; Interview Shortlist Action
                </p>
                <p className="mt-1">
                  {isHiringManager ? 'Recommending' : 'Advancing'}{' '}
                  <strong className="text-slate-900">
                    {advanceCandidates
                      .map((a) => `${a.candidateName} (${a.candidateCode})`)
                      .join(', ')}
                  </strong>{' '}
                  to{' '}
                  <strong className="text-slate-900">
                    Interview Scheduled
                  </strong>{' '}
                  {isHiringManager
                    ? 'sends your recommendation to the HR Recruiter.'
                    : 'executes the pipeline transition and logs the audit event.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleAdvanceAction(advanceCandidates.map((a) => a.id))
                }
                className="shrink-0 rounded-xl bg-[#0D9488] px-5 py-2.5 text-xs font-bold text-white shadow-2xs hover:bg-teal-700"
              >
                {isHiringManager ? 'Send to HR' : 'Advance Now'}
              </button>
            </div>
          )}
        </section>

        {/* Right Panel: Mandatory Governance — Rejection Recommendation */}
        <aside className="xl:col-span-4">
          <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <span className="inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold text-red-700 ring-1 ring-red-200/80">
              Mandatory Governance
            </span>
            <h2 className="mt-3.5 text-base font-bold text-slate-900">
              {isHiringManager
                ? 'Rejection Recommendation'
                : 'Standardized Rejection'}
            </h2>

            <form onSubmit={handleRejectSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Selected Candidate(s) for Rejection
                </label>
                <select
                  value={rejectionTarget?.id ?? ''}
                  onChange={(e) => setRejectionTargetId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {queueApps.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.isPiiUnmasked
                        ? `${a.candidateName} (${a.referenceCode})`
                        : `Candidate ${a.candidateCode} (${a.referenceCode})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mandatory Rejection Reason Code{' '}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={reasonCode}
                  onChange={(e) =>
                    setReasonCode(e.target.value as RejectionReasonCode)
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
                >
                  {REJECTION_REASON_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-slate-400">
                  API blocks individual or bulk rejections without a
                  standardized reason code.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Internal Decision Rationale (Audit Log Only)
                </label>
                <textarea
                  rows={4}
                  value={rationale}
                  onChange={(e) => setRationale(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {!isHiringManager && (
                <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs text-slate-700">
                  <label className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={delayedDispatch}
                      onChange={(e) => setDelayedDispatch(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <span>
                      <strong className="text-slate-900">
                        Delayed Rejection Dispatch (24h cooling window)
                      </strong>
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={releaseSkillGap}
                      onChange={(e) => setReleaseSkillGap(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <span>
                      <strong className="text-slate-900">
                        Release Personalized Skill Gap Report
                      </strong>
                    </span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={!rejectionTarget}
                className="w-full rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:bg-slate-300"
              >
                {isHiringManager ? 'Send to HR' : 'Confirm Rejection'}
              </button>
            </form>
          </div>
        </aside>
      </div>

      {/* Recommend Rejection Modal (08-recommend-rejection-blue 2) */}
      {rejectModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {isHiringManager ? 'Recommend rejection' : 'Reject candidate'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {rejectModalApp.isPiiUnmasked
                    ? rejectModalApp.candidateName
                    : `Candidate ${rejectModalApp.candidateCode}`}{' '}
                  • {rejectModalApp.referenceCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRejectModalApp(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                bulkAction({
                  applicationIds: [rejectModalApp.id],
                  action: 'REJECT',
                  reasonCode,
                  note: rationale,
                  delayedDispatch,
                  releaseSkillGap,
                });
                setRejectModalApp(null);
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Reason code <span className="text-red-500">*</span>
                </label>
                <select
                  value={reasonCode}
                  onChange={(e) =>
                    setReasonCode(e.target.value as RejectionReasonCode)
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                >
                  {REJECTION_REASON_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Internal rationale
                </label>
                <textarea
                  rows={3}
                  value={rationale}
                  onChange={(e) => setRationale(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>

              {isHiringManager && (
                <div className="rounded-xl bg-[#F3EFFF] px-3.5 py-2.5 text-xs text-purple-900">
                  The candidate is not notified. HR decides.
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectModalApp(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  {isHiringManager ? 'Send to HR' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
