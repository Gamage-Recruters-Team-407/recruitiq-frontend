'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePipeline } from '@/modules/pipeline/PipelineContext';
import {
  DEFAULT_PIPELINE_STAGES,
  formatMatchTierLabel,
  getSlaStatus,
  getStageConfig,
  isValidTransition,
} from '@/modules/pipeline/state-machine';
import {
  MatchTier,
  PipelineApplication,
  SlaStatus,
  StageKey,
} from '@/modules/pipeline/types';
import { StageTransitionModal } from '@/modules/pipeline/components/StageActionModals';

const BOARD_COLUMNS: {
  key: StageKey;
  title: string;
  showBlindPill?: boolean;
}[] = [
  { key: 'AI_SCREENED', title: 'AI Screened', showBlindPill: true },
  { key: 'SHORTLISTED', title: 'Shortlisted' },
  { key: 'TECHNICAL_ASSESSMENT', title: 'Tech Assessment' },
  { key: 'INTERVIEW_COMPLETED', title: 'Interview Completed' },
];

const STAGE_PILL_STYLES: Record<StageKey, string> = {
  APPLIED: 'bg-slate-100 text-slate-700 border-slate-200',
  AI_SCREENED: 'bg-purple-50 text-purple-700 border-purple-200',
  SHORTLISTED: 'bg-sky-50 text-sky-700 border-sky-200',
  TECHNICAL_ASSESSMENT: 'bg-blue-50 text-blue-700 border-blue-200',
  INTERVIEW_SCHEDULED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  INTERVIEW_COMPLETED: 'bg-violet-50 text-violet-700 border-violet-200',
  OFFER_EXTENDED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  HIRED: 'bg-green-100 text-green-800 border-green-300',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  WITHDRAWN: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function RecruitmentPipelineBoardPage() {
  const {
    role,
    requisitions,
    selectedJob,
    setSelectedJobId,
    jobApplications,
    transitionStage,
    addToast,
  } = usePipeline();

  const [searchQuery, setSearchQuery] = useState('');
  const [matchTierFilter, setMatchTierFilter] = useState<'ALL' | MatchTier>('ALL');
  const [slaFilter, setSlaFilter] = useState<'ALL' | SlaStatus>('ALL');
  const [focusedStage, setFocusedStage] = useState<StageKey | null>(null);
  const [modalApp, setModalApp] = useState<{
    app: PipelineApplication;
    defaultTarget?: StageKey;
  } | null>(null);
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<StageKey | null>(null);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobApplications.filter((app) => {
      if (matchTierFilter !== 'ALL' && app.matchTier !== matchTierFilter) {
        return false;
      }
      if (slaFilter !== 'ALL') {
        const sla = getSlaStatus(
          app.daysInStage,
          getStageConfig(app.currentStage).isTerminal
        );
        if (sla !== slaFilter) return false;
      }
      if (q) {
        const hay = [
          app.isPiiUnmasked ? app.candidateName : '',
          app.candidateCode,
          app.referenceCode,
          app.headline,
          ...app.skills,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobApplications, searchQuery, matchTierFilter, slaFilter]);

  const visibleColumns = useMemo(() => {
    if (!focusedStage) return BOARD_COLUMNS;
    const exists = BOARD_COLUMNS.find((c) => c.key === focusedStage);
    if (exists) return [exists];
    const cfg = getStageConfig(focusedStage);
    return [
      {
        key: cfg.key,
        title: cfg.label,
        showBlindPill: cfg.isBlindStage,
      },
    ];
  }, [focusedStage]);

  const handleDropOnColumn = (targetStage: StageKey) => {
    setDragOverColumn(null);
    if (!draggedAppId) return;
    const app = jobApplications.find((a) => a.id === draggedAppId);
    setDraggedAppId(null);
    if (!app || app.currentStage === targetStage) return;

    if (!isValidTransition(app.currentStage, targetStage)) {
      addToast({
        title: 'Transition blocked by state machine',
        description: `Cannot move directly from ${getStageConfig(app.currentStage).label} to ${getStageConfig(targetStage).label}.`,
        variant: 'error',
      });
      return;
    }

    setModalApp({ app, defaultTarget: targetStage });
  };

  const getMatchBadgeClass = (score: number) => {
    if (score >= 80) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (score >= 65) return 'bg-sky-50 text-sky-700 border-sky-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const getReadinessBadge = (app: PipelineApplication) => {
    if (app.liveProbeBadge) {
      return (
        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">
          {app.liveProbeBadge}
        </span>
      );
    }
    if (app.readinessTier === 'ROLE_READY') {
      return (
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          Role Ready
        </span>
      );
    }
    if (app.moderateGaps > 0 && app.currentStage !== 'AI_SCREENED') {
      return (
        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
          {app.moderateGaps} Mod Gap
        </span>
      );
    }
    return (
      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
        {app.currentStage === 'SHORTLISTED'
          ? `${app.readinessScore}% Readiness`
          : 'Near Ready'}
      </span>
    );
  };

  const getCardActionLabel = (stage: StageKey) => {
    if (role !== 'HIRING_MANAGER') {
      if (stage === 'AI_SCREENED') return 'Shortlist →';
      if (stage === 'INTERVIEW_COMPLETED') return 'Extend Offer →';
      return 'Move Stage →';
    }
    if (stage === 'AI_SCREENED') return 'Recommend →';
    if (stage === 'SHORTLISTED') return 'Open Review →';
    if (stage === 'TECHNICAL_ASSESSMENT') return 'Advance →';
    if (stage === 'INTERVIEW_COMPLETED') return 'Decide →';
    return 'Action →';
  };

  return (
    <div className="w-full space-y-5">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            RecruitIQ / Pipeline &amp; Shortlisting / Recruitment Pipeline Board
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Recruitment Pipeline Board
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select Job Requisition"
            value={selectedJob.id}
            onChange={(e) => {
              setSelectedJobId(e.target.value);
              setFocusedStage(null);
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-2xs focus:border-blue-500 focus:outline-none"
          >
            {requisitions.map((req) => (
              <option key={req.id} value={req.id}>
                {req.code} — {req.title}
              </option>
            ))}
          </select>

          <Link
            href="/pipeline/stages"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
          >
            Tabular View &amp; Stage Rules
          </Link>
        </div>
      </div>

      {/* Filter Bar + Policy Pills */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1 max-w-xs">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by candidate, skill, or ID..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by Match Tier"
              value={matchTierFilter}
              onChange={(e) =>
                setMatchTierFilter(e.target.value as 'ALL' | MatchTier)
              }
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Match Tiers</option>
              <option value="STRONG_FIT">Strong Fit (80–100%)</option>
              <option value="GOOD_FIT">Good Fit (65–79%)</option>
              <option value="PARTIAL_FIT">Partial Fit (45–64%)</option>
              <option value="LOW_FIT">Low Fit (&lt;45%)</option>
            </select>

            <select
              aria-label="Filter by SLA Status"
              value={slaFilter}
              onChange={(e) =>
                setSlaFilter(e.target.value as 'ALL' | SlaStatus)
              }
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All SLA Statuses</option>
              <option value="OK">SLA OK (&lt;5d)</option>
              <option value="AMBER">Amber Warning (5–9d)</option>
              <option value="OVERDUE">Red Overdue (10d+)</option>
            </select>

            {(searchQuery || matchTierFilter !== 'ALL' || slaFilter !== 'ALL' || focusedStage) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setMatchTierFilter('ALL');
                  setSlaFilter('ALL');
                  setFocusedStage(null);
                }}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {selectedJob.blindScreeningEnabled && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-[#F3EFFF] px-3.5 py-1.5 text-xs font-semibold text-purple-800">
                <span className="h-2 w-2 rounded-full bg-purple-600" />
                Blind Screening: Unmasks at{' '}
                {getStageConfig(selectedJob.blindUnmaskStage).label}
              </span>
            )}
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
              Headcount: {selectedJob.filledHeadcount} /{' '}
              {selectedJob.targetHeadcount} Filled
            </span>
          </div>
        </div>
      </div>

      {/* 10-Stage Default Pipeline Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-bold tracking-wider text-slate-500">
          10-STAGE DEFAULT PIPELINE:
        </span>
        {DEFAULT_PIPELINE_STAGES.map((stage) => {
          const isFocused = focusedStage === stage.key;
          const count = selectedJob.stageCounts[stage.key] ?? 0;
          return (
            <button
              key={stage.key}
              type="button"
              onClick={() =>
                setFocusedStage((prev) =>
                  prev === stage.key ? null : stage.key
                )
              }
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                STAGE_PILL_STYLES[stage.key]
              } ${
                isFocused
                  ? 'ring-2 ring-blue-600 ring-offset-1'
                  : 'hover:opacity-90'
              }`}
            >
              {stage.order}. {stage.shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {/* Drag hint */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          {role === 'HIRING_MANAGER'
            ? 'Hiring Manager Mode: Click any card action or drag a card to send a stage recommendation to HR.'
            : 'HR Recruiter Mode: Drag cards across valid stages or click an action to execute transitions with Optimistic Concurrency Lock.'}
        </span>
        {focusedStage && (
          <button
            type="button"
            onClick={() => setFocusedStage(null)}
            className="font-semibold text-blue-600 hover:underline"
          >
            Show all 4 active board columns
          </button>
        )}
      </div>

      {/* Kanban Board Columns */}
      <div
        className={`grid gap-4 ${
          visibleColumns.length === 1
            ? 'grid-cols-1 max-w-md'
            : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
        }`}
      >
        {visibleColumns.map((col) => {
          const cards = filteredApplications.filter(
            (a) => a.currentStage === col.key
          );
          const totalInCol = selectedJob.stageCounts[col.key] ?? cards.length;
          const isDropTarget = dragOverColumn === col.key;

          return (
            <section
              key={col.key}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverColumn(col.key);
              }}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={() => handleDropOnColumn(col.key)}
              className={`flex min-h-[440px] flex-col rounded-2xl border p-3.5 transition-colors ${
                isDropTarget
                  ? 'border-blue-400 bg-blue-50/50'
                  : 'border-slate-200/80 bg-[#F1F5F9]/75'
              }`}
            >
              {/* Column Header */}
              <div className="mb-3.5 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900">
                    {col.title}
                  </h2>
                  {col.showBlindPill && selectedJob.blindScreeningEnabled && (
                    <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-bold text-purple-700">
                      Blind
                    </span>
                  )}
                </div>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-2 text-xs font-bold text-slate-600 shadow-2xs ring-1 ring-slate-200">
                  {totalInCol}
                </span>
              </div>

              {/* Cards */}
              <div className="flex flex-1 flex-col gap-3">
                {cards.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/50 p-6 text-center text-xs text-slate-400">
                    No matching candidates in {col.title}
                  </div>
                ) : (
                  cards.map((app) => {
                    const sla = getSlaStatus(app.daysInStage);
                    const displayName = app.isPiiUnmasked
                      ? app.candidateName
                      : `Candidate ${app.candidateCode}`;

                    return (
                      <article
                        key={app.id}
                        draggable
                        onDragStart={() => setDraggedAppId(app.id)}
                        onDragEnd={() => {
                          setDraggedAppId(null);
                          setDragOverColumn(null);
                        }}
                        className={`group cursor-grab rounded-xl border bg-white p-4 shadow-2xs transition-all hover:shadow-md active:cursor-grabbing ${
                          sla === 'OVERDUE'
                            ? 'border-red-200 ring-1 ring-red-100'
                            : 'border-slate-200/90'
                        }`}
                      >
                        {/* Top row: Name + Score/Rating */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-bold text-slate-900">
                              {displayName}
                              {app.tags.includes('Top Finalist') && (
                                <span className="ml-1 block text-xs font-semibold text-slate-700">
                                  (Finalist)
                                </span>
                              )}
                            </h3>
                            <p className="mt-1 truncate text-xs text-slate-500">
                              {app.panelSummary ?? app.headline}
                            </p>
                          </div>

                          {app.panelRating ? (
                            <span className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                              ★ {app.panelRating.toFixed(1)} / 5.0
                            </span>
                          ) : (
                            <span
                              className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-bold ${getMatchBadgeClass(
                                app.matchScore
                              )}`}
                            >
                              {app.matchScore.toFixed(1)}%{' '}
                              {formatMatchTierLabel(app.matchScore)}
                            </span>
                          )}
                        </div>

                        {/* Middle pills */}
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          {app.panelRating ? (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              AI: {app.matchScore.toFixed(1)}%
                            </span>
                          ) : (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              Mandatory: {app.mandatorySkillsMet}/
                              {app.mandatorySkillsTotal}
                            </span>
                          )}

                          {getReadinessBadge(app)}
                        </div>

                        {/* SLA Alert Pill (when Amber or Overdue) */}
                        {sla === 'AMBER' && (
                          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                            <span>⏱</span> {app.daysInStage}d in stage
                          </div>
                        )}
                        {sla === 'OVERDUE' && (
                          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200">
                            <span>▲</span> {app.daysInStage}d SLA Red
                          </div>
                        )}

                        {/* Card Footer */}
                        <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                          <span
                            className={
                              sla === 'OVERDUE'
                                ? 'font-semibold text-red-600'
                                : 'text-slate-500'
                            }
                          >
                            {sla === 'OVERDUE'
                              ? 'Overdue'
                              : `${app.daysInStage}d in stage`}
                          </span>

                          <button
                            type="button"
                            onClick={() => setModalApp({ app })}
                            className="font-semibold text-blue-600 transition-colors hover:text-blue-800"
                          >
                            {getCardActionLabel(app.currentStage)}
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Stage Transition / Recommend Modal */}
      {modalApp && (
        <StageTransitionModal
          application={modalApp.app}
          job={selectedJob}
          role={role}
          defaultTargetStage={modalApp.defaultTarget}
          onClose={() => setModalApp(null)}
          onConfirm={({ targetStage, note, reasonCode, queueAtsUpdate }) =>
            transitionStage({
              applicationId: modalApp.app.id,
              targetStage,
              expectedVersion: modalApp.app.version,
              note,
              reasonCode,
              queueAtsUpdate,
            })
          }
        />
      )}
    </div>
  );
}
