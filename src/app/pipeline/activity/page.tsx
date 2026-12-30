'use client';

import React, { useMemo, useState } from 'react';
import { usePipeline } from '@/modules/pipeline/PipelineContext';
import { StageHistoryEntry } from '@/modules/pipeline/types';

const EVENT_DOT_COLORS: Record<StageHistoryEntry['actionType'], string> = {
  HIRING_DECISION: 'bg-emerald-500',
  SCORECARD: 'bg-purple-500',
  INTERVIEW: 'bg-blue-500',
  UNMASKED: 'bg-teal-500',
  INTERNAL_NOTE: 'bg-amber-500',
  SKILL_GAP: 'bg-indigo-500',
  AI_MATCH: 'bg-violet-500',
  STAGE_TRANSITION: 'bg-slate-500',
  RECOMMENDATION: 'bg-sky-500',
  REJECTION: 'bg-red-500',
  REOPEN: 'bg-amber-600',
  HUMAN_OVERRIDE: 'bg-fuchsia-600',
  OFFER: 'bg-emerald-600',
};

export default function ApplicationActivityHistoryPage() {
  const { selectedJob, jobApplications, addToast } = usePipeline();

  const [selectedAppId, setSelectedAppId] = useState<string>(
    jobApplications[0]?.id ?? ''
  );
  const [filterType, setFilterType] = useState<'ALL' | 'OPERATIONAL' | 'AI'>(
    'ALL'
  );
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [includeActorNames, setIncludeActorNames] = useState(true);

  const activeApp = useMemo(
    () =>
      jobApplications.find((a) => a.id === selectedAppId) ?? jobApplications[0],
    [jobApplications, selectedAppId]
  );

  const events = useMemo(() => {
    if (!activeApp) return [];
    const list = activeApp.history;
    if (filterType === 'AI') {
      return list.filter((e) =>
        ['AI_MATCH', 'SKILL_GAP', 'HUMAN_OVERRIDE'].includes(e.actionType)
      );
    }
    if (filterType === 'OPERATIONAL') {
      return list.filter(
        (e) => !['AI_MATCH', 'SKILL_GAP'].includes(e.actionType)
      );
    }
    return list;
  }, [activeApp, filterType]);

  if (!activeApp) {
    return (
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <h1 className="text-lg font-bold text-slate-900">
          Application Activity History
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          No applications loaded yet. Connect the backend API to view the
          append-only audit timeline.
        </p>
      </div>
    );
  }

  const displayName = activeApp.isPiiUnmasked
    ? activeApp.candidateName
    : `Candidate ${activeApp.candidateCode}`;

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            RecruitIQ / Final Decision &amp; Audit / Application Activity
            History
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Application Activity History
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select Application"
            value={activeApp.id}
            onChange={(e) => setSelectedAppId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs focus:border-blue-500 focus:outline-none"
          >
            {jobApplications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.referenceCode} —{' '}
                {app.isPiiUnmasked
                  ? app.candidateName
                  : `Candidate ${app.candidateCode}`}{' '}
                ({app.jobCode})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setExportModalOpen(true)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
          >
            Export Audit Trail (PDF)
          </button>
        </div>
      </div>

      {/* End-to-End Traceability Chain Bar (SRS Section 6.17) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="text-xs font-bold tracking-wider text-slate-800">
            END-TO-END TRACEABILITY CHAIN:
          </span>
          <span>
            Tenant <strong className="text-slate-900">GR-PVT</strong>
          </span>
          <span className="text-slate-400">→</span>
          <span>
            Job{' '}
            <strong className="text-slate-900">
              {selectedJob.code} (v{selectedJob.requirementVersion})
            </strong>
          </span>
          <span className="text-slate-400">→</span>
          <span>
            CV Snapshot{' '}
            <strong className="text-slate-900">{activeApp.cvSnapshotId}</strong>
          </span>
          <span className="text-slate-400">→</span>
          <span>
            Match{' '}
            <strong className="text-slate-900">
              {activeApp.matchScore.toFixed(1)}%
            </strong>
          </span>
          <span className="text-slate-400">→</span>
          <span>
            Skill Gap{' '}
            <strong className="text-slate-900">
              {activeApp.readinessScore}%
            </strong>
          </span>
          {activeApp.panelRating && (
            <>
              <span className="text-slate-400">→</span>
              <span>
                Panel{' '}
                <strong className="text-slate-900">
                  {activeApp.panelRating.toFixed(1)}/5.0
                </strong>
              </span>
            </>
          )}
          <span className="ml-auto rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
            Append-Only Immutable Log
          </span>
        </div>
      </section>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Unified Chronological Event Timeline */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Unified Chronological Event Timeline
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Every operational transition, AI computation, human override,
                and scorecard event for {displayName}
              </p>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setFilterType('ALL')}
                className={`rounded-lg px-3 py-1 transition-colors ${
                  filterType === 'ALL'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Events ({activeApp.history.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterType('OPERATIONAL')}
                className={`rounded-lg px-3 py-1 transition-colors ${
                  filterType === 'OPERATIONAL'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pipeline &amp; Decisions
              </button>
              <button
                type="button"
                onClick={() => setFilterType('AI')}
                className={`rounded-lg px-3 py-1 transition-colors ${
                  filterType === 'AI'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                AI &amp; Overrides
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {events.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                No audit events recorded for this filter yet. Perform a stage
                transition, note, or override to see live append-only entries.
              </div>
            ) : (
              events.map((evt, idx) => (
                <div key={evt.id} className="relative flex gap-4">
                  {/* Timeline line & dot */}
                  <div className="flex flex-col items-center">
                    <span
                      className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ring-4 ring-white ${
                        EVENT_DOT_COLORS[evt.actionType] ?? 'bg-slate-400'
                      }`}
                    />
                    {idx < events.length - 1 && (
                      <div className="mt-1 w-px flex-1 bg-slate-200" />
                    )}
                  </div>

                  {/* Event Card */}
                  <div className="flex-1 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <h3 className="text-xs font-bold text-slate-900">
                        {evt.title ?? `${evt.fromStage ?? 'Start'} → ${evt.toStage}`}
                      </h3>
                      <span className="text-xs font-medium text-slate-400">
                        {evt.transitionedAt}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Actor: {evt.actorName}
                      </span>
                      {evt.note ? ` • ${evt.note}` : ''}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right: Immutable Snapshot Metadata + Compliance Rules */}
        <aside className="space-y-5 xl:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Immutable Snapshot Metadata
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Application ID</dt>
                <dd className="font-bold text-slate-900">
                  {activeApp.referenceCode}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Requisition Version</dt>
                <dd className="font-bold text-slate-900">
                  {selectedJob.code} (v{selectedJob.requirementVersion})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">CV Snapshot ID</dt>
                <dd className="font-bold text-slate-900">
                  {activeApp.cvSnapshotId}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">AI Model Version</dt>
                <dd className="font-mono text-xs font-semibold text-slate-800">
                  {activeApp.aiModelVersion}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Blind Unmask Event</dt>
                <dd>
                  {activeApp.isPiiUnmasked ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {activeApp.unmaskedDateLabel ?? 'Logged'}
                    </span>
                  ) : (
                    <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                      Still Masked
                    </span>
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Retention Window</dt>
                <dd className="font-bold text-slate-900">24 Months (PDPA)</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Compliance &amp; Integrity Rules
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
              <li>
                • Append-only storage prevents ordinary users, Recruiters, or
                Admins from altering historical events (NFR-AUD-002).
              </li>
              <li>
                • Subsequent candidate CV uploads never alter historical AI
                scores tied to{' '}
                <strong className="text-slate-800">
                  {activeApp.cvSnapshotId}
                </strong>{' '}
                (BR-007).
              </li>
              <li>
                • Panel scorecards are permanently locked once Final Hiring
                Disposition is recorded (FR-INT-008).
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Export Audit Trail PDF Modal (16-09-11-export-pdf) */}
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
                  value={`Application activity history • ${activeApp.referenceCode}`}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-800"
                />
              </div>
              <label className="flex items-center gap-2.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={includeActorNames}
                  onChange={(e) => setIncludeActorNames(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Include timestamps and actor names
              </label>
              <div className="rounded-xl bg-[#F3EFFF] px-3.5 py-2.5 text-xs text-purple-900">
                Internal document. Share with care.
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
                      title: 'Audit Trail PDF exported',
                      description: `Audit_${activeApp.referenceCode}.pdf downloaded.`,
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
