'use client';

import React, { useState } from 'react';
import {
  getStageConfig,
  PERMITTED_TRANSITIONS,
  REJECTION_REASON_OPTIONS,
  REOPEN_RESTORE_STAGES,
  willTriggerUnmask,
} from '../state-machine';
import {
  JobRequisitionSummary,
  PipelineApplication,
  RejectionReasonCode,
  StageKey,
  UserRole,
} from '../types';

interface TransitionModalProps {
  application: PipelineApplication;
  job: JobRequisitionSummary;
  role: UserRole;
  defaultTargetStage?: StageKey;
  onClose: () => void;
  onConfirm: (params: {
    targetStage: StageKey;
    note: string;
    reasonCode?: RejectionReasonCode;
    queueAtsUpdate?: boolean;
  }) => { ok: boolean; error?: string };
}

export function StageTransitionModal({
  application,
  job,
  role,
  defaultTargetStage,
  onClose,
  onConfirm,
}: TransitionModalProps) {
  const permitted: StageKey[] = PERMITTED_TRANSITIONS[
    application.currentStage
  ].filter((s): s is StageKey => s !== 'WITHDRAWN');
  const initialStage =
    defaultTargetStage && permitted.includes(defaultTargetStage)
      ? defaultTargetStage
      : permitted[0] ?? 'SHORTLISTED';

  const [targetStage, setTargetStage] = useState<StageKey>(initialStage);
  const [note, setNote] = useState(
    `${application.mandatorySkillsMet}/${application.mandatorySkillsTotal} mandatory skills met.`
  );
  const [reasonCode, setReasonCode] = useState<RejectionReasonCode>(
    'CRITICAL_TECHNICAL_SKILL_GAP'
  );
  const [queueAtsUpdate, setQueueAtsUpdate] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isHiringManager = role === 'HIRING_MANAGER';
  const isRejection = targetStage === 'REJECTED';
  const unmasks = willTriggerUnmask(
    application.isPiiUnmasked,
    job.blindScreeningEnabled,
    job.blindUnmaskStage,
    targetStage
  );

  const displayName = application.isPiiUnmasked
    ? application.candidateName
    : `Candidate ${application.candidateCode}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onConfirm({
      targetStage,
      note,
      reasonCode: isRejection ? reasonCode : undefined,
      queueAtsUpdate,
    });
    if (!res.ok) {
      setError(res.error ?? 'Transition failed.');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isRejection
                ? isHiringManager
                  ? 'Recommend rejection'
                  : 'Reject Candidate'
                : isHiringManager
                  ? `Recommend for ${getStageConfig(targetStage).label}`
                  : targetStage === 'SHORTLISTED'
                    ? 'Shortlist Candidate'
                    : 'Advance Pipeline Stage'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {displayName} • {application.matchScore.toFixed(1)}% match • Lock v
              {application.version}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Target Pipeline Stage
            </label>
            <select
              value={targetStage}
              onChange={(e) => {
                setTargetStage(e.target.value as StageKey);
                setError(null);
              }}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {permitted.map((st) => (
                <option key={st} value={st}>
                  {getStageConfig(st).label}
                </option>
              ))}
            </select>
          </div>

          {isRejection && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Reason code <span className="text-red-500">*</span>
              </label>
              <select
                value={reasonCode}
                onChange={(e) =>
                  setReasonCode(e.target.value as RejectionReasonCode)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {REJECTION_REASON_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {isHiringManager
                ? isRejection
                  ? 'Internal rationale'
                  : 'Note to HR'
                : 'Recruiter Note (Audit Log)'}
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Provide objective, job-related rationale..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {!isHiringManager && !isRejection && (
            <label className="flex items-center gap-2.5 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={queueAtsUpdate}
                onChange={(e) => setQueueAtsUpdate(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Queue candidate status update in ATS
            </label>
          )}

          {unmasks && (
            <div className="rounded-xl bg-[#F3EFFF] px-3.5 py-2.5 text-xs text-slate-700">
              {isHiringManager
                ? `Identity unmasks only after HR moves to ${getStageConfig(job.blindUnmaskStage).label}.`
                : `Advancing to ${getStageConfig(targetStage).label} will unmask personal identity fields (Name, Photo, Email) and log an audit event.`}
            </div>
          )}

          {isRejection && isHiringManager && (
            <div className="rounded-xl bg-[#F3EFFF] px-3.5 py-2.5 text-xs text-slate-700">
              The candidate is not notified. HR decides.
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors ${
                isRejection
                  ? 'bg-red-600 hover:bg-red-700'
                  : !isHiringManager && targetStage === 'SHORTLISTED'
                    ? 'bg-teal-600 hover:bg-teal-700'
                    : 'bg-[#2563EB] hover:bg-blue-700'
              }`}
            >
              {isHiringManager
                ? isRejection
                  ? 'Send to HR'
                  : 'Send Recommendation'
                : isRejection
                  ? 'Confirm Rejection'
                  : targetStage === 'SHORTLISTED'
                    ? 'Confirm Shortlist'
                    : 'Confirm Stage Move'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ReopenModalProps {
  application: PipelineApplication;
  role: UserRole;
  onClose: () => void;
  onConfirm: (params: {
    restoreStage: StageKey;
    justification: string;
  }) => { ok: boolean; error?: string };
}

export function ReopenApplicationModal({
  application,
  role,
  onClose,
  onConfirm,
}: ReopenModalProps) {
  const [restoreStage, setRestoreStage] = useState<StageKey>('SHORTLISTED');
  const [justification, setJustification] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isHiringManager = role === 'HIRING_MANAGER';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onConfirm({ restoreStage, justification });
    if (!res.ok) {
      setError(res.error ?? 'Could not reopen application.');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200"
      >
        <div className="flex items-start justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {isHiringManager ? 'Request to reopen' : 'Reopen Rejected Application'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Application
            </label>
            <input
              type="text"
              readOnly
              value={`${application.candidateName} (${application.referenceCode})`}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Restore to stage
            </label>
            <select
              value={restoreStage}
              onChange={(e) => setRestoreStage(e.target.value as StageKey)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {REOPEN_RESTORE_STAGES.map((st) => (
                <option key={st} value={st}>
                  {getStageConfig(st).label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Justification <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={justification}
              onChange={(e) => {
                setJustification(e.target.value);
                setError(null);
              }}
              placeholder="Explain why this rejected application should be restored..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {isHiringManager ? 'Send Request' : 'Confirm Reopen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
