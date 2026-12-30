'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePipeline } from '@/modules/pipeline/PipelineContext';
import {
  formatMatchTierLabel,
  getSlaStatus,
  getStageConfig,
  PERMITTED_TRANSITIONS,
  REJECTION_REASON_OPTIONS,
  REOPEN_RESTORE_STAGES,
  willTriggerUnmask,
} from '@/modules/pipeline/state-machine';
import {
  PipelineApplication,
  RejectionReasonCode,
  StageKey,
} from '@/modules/pipeline/types';
import { ReopenApplicationModal } from '@/modules/pipeline/components/StageActionModals';

const STAGE_BADGE_COLORS: Record<StageKey, string> = {
  APPLIED: 'bg-slate-100 text-slate-700',
  AI_SCREENED: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200',
  SHORTLISTED: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
  TECHNICAL_ASSESSMENT: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
  INTERVIEW_SCHEDULED: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200',
  INTERVIEW_COMPLETED: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200',
  OFFER_EXTENDED: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  HIRED: 'bg-green-100 text-green-800 ring-1 ring-green-300',
  REJECTED: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  WITHDRAWN: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
};

export default function StageManagementPage() {
  const {
    role,
    selectedJob,
    jobApplications,
    transitionStage,
    reopenApplication,
  } = usePipeline();

  const isHiringManager = role === 'HIRING_MANAGER';

  const orderedApps = useMemo(() => {
    const rank = (app: PipelineApplication) => {
      if (!app.isPiiUnmasked && app.currentStage === 'AI_SCREENED') return 0;
      if (app.currentStage === 'INTERVIEW_COMPLETED') return 1;
      if (app.currentStage === 'TECHNICAL_ASSESSMENT') return 2;
      if (app.currentStage === 'SHORTLISTED') return 3;
      if (app.currentStage === 'REJECTED') return 5;
      return 4;
    };
    return [...jobApplications].sort((a, b) => rank(a) - rank(b));
  }, [jobApplications]);

  const activeApps = useMemo(
    () => orderedApps.filter((a) => a.currentStage !== 'REJECTED'),
    [orderedApps]
  );
  const rejectedApps = useMemo(
    () => orderedApps.filter((a) => a.currentStage === 'REJECTED'),
    [orderedApps]
  );

  const [selectedAppId, setSelectedAppId] = useState<string>(
    activeApps.find((a) => !a.isPiiUnmasked)?.id ??
      activeApps[0]?.id ??
      orderedApps[0]?.id ??
      ''
  );

  const selectedApp = useMemo(
    () =>
      jobApplications.find((a) => a.id === selectedAppId) ??
      activeApps[0] ??
      jobApplications[0],
    [jobApplications, activeApps, selectedAppId]
  );

  const permittedTargets: StageKey[] = useMemo(() => {
    if (!selectedApp) return [];
    return PERMITTED_TRANSITIONS[selectedApp.currentStage].filter(
      (st): st is StageKey => st !== 'WITHDRAWN'
    );
  }, [selectedApp]);

  const [targetStage, setTargetStage] = useState<StageKey>(
    permittedTargets[0] ?? 'SHORTLISTED'
  );
  const [transitionNote, setTransitionNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState<RejectionReasonCode>(
    'CRITICAL_TECHNICAL_SKILL_GAP'
  );
  const [transitionError, setTransitionError] = useState<string | null>(null);

  // Bottom Reopen Form state
  const [reopenAppId, setReopenAppId] = useState<string>(
    rejectedApps[0]?.id ?? ''
  );
  const [restoreStage, setRestoreStage] = useState<StageKey>('SHORTLISTED');
  const [reopenJustification, setReopenJustification] = useState('');
  const [reopenError, setReopenError] = useState<string | null>(null);
  const [reopenModalApp, setReopenModalApp] =
    useState<PipelineApplication | null>(null);

  // Sync targetStage whenever selectedApp changes
  useEffect(() => {
    if (permittedTargets.length > 0 && !permittedTargets.includes(targetStage)) {
      setTargetStage(permittedTargets[0]);
    }
    setTransitionError(null);
  }, [selectedApp?.id, permittedTargets, targetStage]);

  // Sync reopenAppId when rejectedApps changes
  useEffect(() => {
    if (
      rejectedApps.length > 0 &&
      !rejectedApps.some((a) => a.id === reopenAppId)
    ) {
      setReopenAppId(rejectedApps[0].id);
    }
  }, [rejectedApps, reopenAppId]);

  const triggersUnmask = selectedApp
    ? willTriggerUnmask(
        selectedApp.isPiiUnmasked,
        selectedJob.blindScreeningEnabled,
        selectedJob.blindUnmaskStage,
        targetStage
      )
    : false;

  const handleTransitionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    const res = transitionStage({
      applicationId: selectedApp.id,
      targetStage,
      expectedVersion: selectedApp.version,
      note: transitionNote,
      reasonCode: targetStage === 'REJECTED' ? rejectionReason : undefined,
    });
    if (!res.ok) {
      setTransitionError(res.error ?? 'Transition failed.');
    } else {
      setTransitionError(null);
    }
  };

  const handleReopenFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenAppId) return;
    const res = reopenApplication({
      applicationId: reopenAppId,
      restoreStage,
      justification: reopenJustification,
    });
    if (!res.ok) {
      setReopenError(res.error ?? 'Reopen failed.');
    } else {
      setReopenError(null);
    }
  };

  const getMatchPillClass = (score: number) => {
    if (score >= 80) return 'bg-emerald-50 text-emerald-700';
    if (score >= 65) return 'bg-sky-50 text-sky-700';
    return 'bg-amber-50 text-amber-700';
  };

  const selectedDisplayName = selectedApp
    ? selectedApp.isPiiUnmasked
      ? selectedApp.candidateName
      : `Candidate ${selectedApp.candidateCode}`
    : '';

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            RecruitIQ / Pipeline &amp; Shortlisting / Stage Management
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Candidate Recruitment Stage Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/pipeline"
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
          >
            Back to Kanban Board
          </Link>
          <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-2 text-xs font-semibold text-slate-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Optimistic Concurrency Lock: Enabled
          </span>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Column: Pipeline Register + Reopen Section */}
        <div className="space-y-6 xl:col-span-8">
          {/* Pipeline Register Table */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">
                Pipeline Register — {selectedJob.code} ({selectedJob.title})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Validated state transitions with role-based permissions (HM
                recommends / HR moves stages)
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold tracking-wider text-slate-400">
                    <th className="pb-3 pr-3">APPLICANT</th>
                    <th className="pb-3 px-3">AI MATCH</th>
                    <th className="pb-3 px-3">CURRENT STAGE</th>
                    <th className="pb-3 px-3">CANDIDATE ALIAS</th>
                    <th className="pb-3 px-3">SLA AGING</th>
                    <th className="pb-3 pl-3 text-right">PERMITTED ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {orderedApps.map((app) => {
                    const stageCfg = getStageConfig(app.currentStage);
                    const sla = getSlaStatus(
                      app.daysInStage,
                      stageCfg.isTerminal
                    );
                    const isSelected = selectedApp?.id === app.id;
                    const displayName = app.isPiiUnmasked
                      ? app.candidateName
                      : `Candidate ${app.candidateCode}`;

                    return (
                      <tr
                        key={app.id}
                        onClick={() => {
                          if (app.currentStage !== 'REJECTED') {
                            setSelectedAppId(app.id);
                          }
                        }}
                        className={`transition-colors ${
                          isSelected
                            ? 'bg-blue-50/50'
                            : 'hover:bg-slate-50/80'
                        } ${
                          app.currentStage !== 'REJECTED'
                            ? 'cursor-pointer'
                            : ''
                        }`}
                      >
                        {/* Applicant */}
                        <td className="py-3.5 pr-3">
                          <p className="font-bold text-slate-900">
                            {displayName}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {app.referenceCode} •{' '}
                            {app.currentStage === 'REJECTED'
                              ? `Code: ${app.rejectionReasonLabel ?? 'Rejected'}`
                              : app.isPiiUnmasked
                                ? `Unmasked • Lock v${app.version}`
                                : `Lock v${app.version}`}
                          </p>
                        </td>

                        {/* AI Match */}
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex flex-col items-center rounded-xl px-2.5 py-1 text-xs font-bold leading-tight ${getMatchPillClass(
                              app.matchScore
                            )}`}
                          >
                            <span>{app.matchScore.toFixed(1)}%</span>
                            <span className="text-xs font-semibold">
                              {formatMatchTierLabel(app.matchScore)}
                            </span>
                          </span>
                        </td>

                        {/* Current Stage */}
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              STAGE_BADGE_COLORS[app.currentStage]
                            }`}
                          >
                            {stageCfg.label}
                          </span>
                        </td>

                        {/* Candidate-Facing Alias */}
                        <td className="py-3.5 px-3 text-xs text-slate-600">
                          {stageCfg.candidateAlias}
                        </td>

                        {/* SLA Aging */}
                        <td className="py-3.5 px-3">
                          {app.currentStage === 'REJECTED' ? (
                            <span className="text-xs text-slate-400">
                              Closed {app.closedDaysAgo ?? 2}d ago
                            </span>
                          ) : sla === 'OVERDUE' ? (
                            <span className="inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 ring-1 ring-red-200">
                              {app.daysInStage}d Overdue
                            </span>
                          ) : sla === 'AMBER' ? (
                            <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                              {app.daysInStage}d Amber
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                              {app.daysInStage}d OK
                            </span>
                          )}
                        </td>

                        {/* Action */}
                        <td className="py-3.5 pl-3 text-right">
                          {app.currentStage === 'REJECTED' ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setReopenModalApp(app);
                              }}
                              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                            >
                              {isHiringManager ? 'Request Reopen' : 'Reopen'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedAppId(app.id);
                              }}
                              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                isSelected
                                  ? 'bg-[#2563EB] text-white shadow-xs hover:bg-blue-700'
                                  : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                              }`}
                            >
                              {isHiringManager ? 'Recommend' : 'Move Stage'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Bottom Card: Request Reopening a Rejected Application */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {isHiringManager
                    ? 'Request Reopening a Rejected Application'
                    : 'Reopen a Rejected Application'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Permitted strictly while parent requisition {selectedJob.code}{' '}
                  remains Published (Open); requires logged justification
                </p>
              </div>
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                Audited Control
              </span>
            </div>

            {rejectedApps.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
                No rejected applications in {selectedJob.code} to reopen.
              </div>
            ) : (
              <form
                onSubmit={handleReopenFormSubmit}
                className="mt-4 space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Rejected Application
                    </label>
                    <select
                      value={reopenAppId}
                      onChange={(e) => setReopenAppId(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                    >
                      {rejectedApps.map((app) => (
                        <option key={app.id} value={app.id}>
                          {app.candidateName} ({app.referenceCode}) — Rejected
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Restore To Active Stage
                    </label>
                    <select
                      value={restoreStage}
                      onChange={(e) =>
                        setRestoreStage(e.target.value as StageKey)
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                    >
                      {REOPEN_RESTORE_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {getStageConfig(st).label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Mandatory Reopen Justification Note{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={reopenJustification}
                    onChange={(e) => setReopenJustification(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {reopenError && (
                  <p className="text-xs font-medium text-red-600">
                    {reopenError}
                  </p>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-400">
                    Logged to immutable Pipeline Activity History with UTC
                    timestamp &amp; Actor ID
                  </p>
                  <button
                    type="submit"
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
                  >
                    {isHiringManager
                      ? 'Send Reopen Request to HR'
                      : 'Reopen Application'}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

        {/* Right Column: Selected Record Transition Panel */}
        <aside className="xl:col-span-4">
          {selectedApp && (
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <span className="inline-flex rounded-full bg-[#F3EFFF] px-3 py-1 text-xs font-semibold text-purple-700">
                Selected Record
              </span>

              <h2 className="mt-3 text-base font-bold text-slate-900">
                Transition: {selectedDisplayName}
              </h2>

              <form
                onSubmit={handleTransitionSubmit}
                className="mt-4 space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Current Stage
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`${getStageConfig(selectedApp.currentStage).label} (${
                      getStageConfig(selectedApp.currentStage).candidateAlias
                    })`}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Target Permitted Stage
                  </label>
                  <select
                    value={targetStage}
                    onChange={(e) => {
                      setTargetStage(e.target.value as StageKey);
                      setTransitionError(null);
                    }}
                    disabled={permittedTargets.length === 0}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none disabled:bg-slate-100"
                  >
                    {permittedTargets.map((st) => (
                      <option key={st} value={st}>
                        {getStageConfig(st).label}
                        {isHiringManager && st !== 'REJECTED'
                          ? ' (Recommend Advance)'
                          : ''}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Invalid stage jumps (e.g., AI Screened → Hired) are blocked
                    by backend state machine.
                  </p>
                </div>

                {targetStage === 'REJECTED' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Mandatory Rejection Reason Code{' '}
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={rejectionReason}
                      onChange={(e) =>
                        setRejectionReason(
                          e.target.value as RejectionReasonCode
                        )
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
                    >
                      {REJECTION_REASON_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {triggersUnmask && (
                  <div className="rounded-xl border border-purple-200/80 bg-[#F3EFFF] p-3.5 text-xs leading-relaxed text-slate-700">
                    <p className="font-bold tracking-wide text-purple-800">
                      BLIND SCREENING UNMASKING TRIGGER
                    </p>
                    <p className="mt-1.5">
                      Advancing{' '}
                      <span className="font-bold text-slate-900">
                        {selectedDisplayName}
                      </span>{' '}
                      to{' '}
                      <span className="font-bold text-slate-900">
                        {getStageConfig(targetStage).label}
                      </span>{' '}
                      will unmask personal identity fields (Name, Photo, Contact
                      Email) and log an{' '}
                      <code className="rounded bg-white/70 px-1 py-0.5 text-xs text-purple-800">
                        identity_unmasked
                      </code>{' '}
                      audit event.
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Transition Rationale / HR Note
                  </label>
                  <textarea
                    rows={4}
                    value={transitionNote}
                    onChange={(e) => setTransitionNote(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {transitionError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {transitionError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={permittedTargets.length === 0}
                  className="w-full rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {isHiringManager
                    ? 'Send Recommendation to HR'
                    : targetStage === 'REJECTED'
                      ? 'Confirm Candidate Rejection'
                      : `Move to ${getStageConfig(targetStage).label}`}
                </button>

                <p className="text-xs leading-relaxed text-slate-400">
                  <span className="font-semibold text-slate-600">
                    Concurrency Guard:
                  </span>{' '}
                  Record version{' '}
                  <code className="font-semibold text-slate-700">
                    v{selectedApp.version}
                  </code>{' '}
                  verified. Concurrent edits by another recruiter will prompt
                  refresh before save.
                </p>
              </form>
            </div>
          )}
        </aside>
      </div>

      {/* Reopen Modal */}
      {reopenModalApp && (
        <ReopenApplicationModal
          application={reopenModalApp}
          role={role}
          onClose={() => setReopenModalApp(null)}
          onConfirm={({ restoreStage: st, justification }) =>
            reopenApplication({
              applicationId: reopenModalApp.id,
              restoreStage: st,
              justification,
            })
          }
        />
      )}
    </div>
  );
}
