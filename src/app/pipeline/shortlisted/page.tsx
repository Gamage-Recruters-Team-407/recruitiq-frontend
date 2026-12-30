'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePipeline } from '@/modules/pipeline/PipelineContext';
import { formatMatchTierLabel } from '@/modules/pipeline/state-machine';
import { StageTransitionModal } from '@/modules/pipeline/components/StageActionModals';

const OVERRIDE_RATINGS = [
  'Keep AI Rating (Strong Fit)',
  'Strong Fit',
  'Good Fit',
  'Hold for Review',
  'Not Suitable',
];

const OVERRIDE_REASONS = [
  'Domain nuance missed by AI',
  'Portfolio/GitHub stronger than CV',
  'CV overstated actual skill',
  'Non-standard career path',
];

export default function ShortlistedCandidateReviewPage() {
  const {
    role,
    selectedJob,
    jobApplications,
    transitionStage,
    saveHumanOverride,
    addInternalNote,
  } = usePipeline();

  const shortlistedPool = useMemo(
    () =>
      jobApplications
        .filter((a) =>
          [
            'SHORTLISTED',
            'TECHNICAL_ASSESSMENT',
            'INTERVIEW_SCHEDULED',
            'INTERVIEW_COMPLETED',
            'OFFER_EXTENDED',
          ].includes(a.currentStage)
        )
        .sort((a, b) => b.matchScore - a.matchScore),
    [jobApplications]
  );

  const [selectedId, setSelectedId] = useState<string>(
    shortlistedPool[0]?.id ?? ''
  );

  const activeCandidate = useMemo(
    () =>
      shortlistedPool.find((c) => c.id === selectedId) ?? shortlistedPool[0],
    [shortlistedPool, selectedId]
  );

  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [transitionModalOpen, setTransitionModalOpen] = useState(false);
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);

  const [overrideRating, setOverrideRating] = useState(OVERRIDE_RATINGS[0]);
  const [overrideReason, setOverrideReason] = useState(OVERRIDE_REASONS[0]);
  const [overrideJustification, setOverrideJustification] = useState('');
  const [noteInput, setNoteInput] = useState('');

  if (!activeCandidate) {
    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <h1 className="text-lg font-bold text-slate-900">
          No Shortlisted Candidates Yet
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Shortlist candidates from the Pipeline Board to inspect multi-criteria
          AI evaluations and skill gap briefs here.
        </p>
        <Link
          href="/pipeline"
          className="mt-4 inline-flex rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Go to Pipeline Board
        </Link>
      </div>
    );
  }

  const handlePostNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addInternalNote({ applicationId: activeCandidate.id, text: noteInput });
    setNoteInput('');
  };

  const handleSaveOverride = (e: React.FormEvent) => {
    e.preventDefault();
    saveHumanOverride({
      applicationId: activeCandidate.id,
      adjustedRating: overrideRating,
      reasonCode: overrideReason,
      justification: overrideJustification,
    });
    setOverrideModalOpen(false);
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            RecruitIQ / Pipeline &amp; Shortlisting / Shortlisted Candidate
            Review
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Shortlisted Candidate Review
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700">
            {selectedJob.code} • Req v{selectedJob.requirementVersion}
          </span>
          <Link
            href="/pipeline/decisions"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
          >
            Side-by-Side Decision
          </Link>
          <Link
            href="/pipeline/activity"
            className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700"
          >
            View Audit Timeline
          </Link>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Ranked List */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-900">
              Shortlisted and Beyond ({shortlistedPool.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Ranked by AI Semantic Match
            </p>

            <div className="mt-4 space-y-2.5">
              {shortlistedPool.map((cand, index) => {
                const isActive = cand.id === activeCandidate.id;
                return (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => setSelectedId(cand.id)}
                    className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                      isActive
                        ? 'border-blue-500 bg-blue-50/40 ring-1 ring-blue-500/30'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {index + 1}. {cand.candidateName}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                          cand.matchScore >= 80
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {cand.matchScore.toFixed(1)}%
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      {cand.candidateCode} •{' '}
                      {cand.readinessTier === 'ROLE_READY'
                        ? `Role Ready (${cand.readinessScore}%)`
                        : `Near Ready (${cand.readinessScore}%)`}{' '}
                      • Conf: {cand.aiConfidence.toFixed(2)}
                    </p>

                    {isActive && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          {cand.mandatorySkillsMet}/{cand.mandatorySkillsTotal}{' '}
                          Mandatory
                        </span>
                        {cand.moderateGaps > 0 && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                            {cand.moderateGaps} Mod Gap
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Detailed Review Area */}
        <div className="space-y-5 lg:col-span-9">
          {/* Top Candidate Profile & 4 Pillars Card */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">
                    {activeCandidate.candidateName} (
                    {activeCandidate.candidateCode})
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                    {activeCandidate.matchScore.toFixed(1)}%{' '}
                    {formatMatchTierLabel(activeCandidate.matchScore)} Fit
                  </span>
                  <span className="rounded-full bg-[#F3EFFF] px-2.5 py-0.5 text-xs font-semibold text-purple-700">
                    AI Confidence: {activeCandidate.aiConfidence.toFixed(2)}{' '}
                    (High)
                  </span>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
                    Unmasked at Shortlisted
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {activeCandidate.headline} •{' '}
                  {activeCandidate.educationSummary} •{' '}
                  {activeCandidate.location}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCvModalOpen(true)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Preview Verified CV (PDF)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransitionModalOpen(true)}
                    className="rounded-xl bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    {role === 'HIRING_MANAGER' ? 'Recommend' : 'Move Stage'}
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Weighted Pillar Breakdown */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-xs font-bold tracking-wider text-slate-500">
                  SKILLS (W = {activeCandidate.pillarBreakdown.skills.weight}%)
                </p>
                <p className="mt-1 text-base font-bold text-blue-700">
                  {activeCandidate.pillarBreakdown.skills.score.toFixed(1)}% →{' '}
                  {activeCandidate.pillarBreakdown.skills.weighted.toFixed(2)}{' '}
                  pts
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {activeCandidate.pillarBreakdown.skills.summary}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-xs font-bold tracking-wider text-slate-500">
                  EXPERIENCE (W ={' '}
                  {activeCandidate.pillarBreakdown.experience.weight}%)
                </p>
                <p className="mt-1 text-base font-bold text-teal-700">
                  {activeCandidate.pillarBreakdown.experience.score.toFixed(1)}%
                  →{' '}
                  {activeCandidate.pillarBreakdown.experience.weighted.toFixed(
                    2
                  )}{' '}
                  pts
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {activeCandidate.pillarBreakdown.experience.summary}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-xs font-bold tracking-wider text-slate-500">
                  DOMAIN (W = {activeCandidate.pillarBreakdown.domain.weight}%)
                </p>
                <p className="mt-1 text-base font-bold text-purple-700">
                  {activeCandidate.pillarBreakdown.domain.score.toFixed(1)}% →{' '}
                  {activeCandidate.pillarBreakdown.domain.weighted.toFixed(2)}{' '}
                  pts
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {activeCandidate.pillarBreakdown.domain.summary}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-xs font-bold tracking-wider text-slate-500">
                  EDUCATION (W ={' '}
                  {activeCandidate.pillarBreakdown.education.weight}%)
                </p>
                <p className="mt-1 text-base font-bold text-amber-700">
                  {activeCandidate.pillarBreakdown.education.score.toFixed(1)}%
                  →{' '}
                  {activeCandidate.pillarBreakdown.education.weighted.toFixed(
                    2
                  )}{' '}
                  pts
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {activeCandidate.pillarBreakdown.education.summary}
                </p>
              </div>
            </div>
          </section>

          {/* Middle 2-col: AI Multi-Criteria Evaluation + Skill Gap Brief */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900">
                AI Multi-Criteria Evaluation
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-800">
                  Executive Fit Summary:
                </span>{' '}
                {activeCandidate.executiveSummary}
              </p>

              {/* Key Strengths */}
              <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5">
                <p className="text-xs font-bold text-emerald-800">
                  ✓ Key Aligned Strengths (CV Grounded)
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-emerald-900/90">
                  {activeCandidate.keyStrengths.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>

              {/* Qualification Risks */}
              {activeCandidate.qualificationRisks.length > 0 && (
                <div className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5">
                  <p className="text-xs font-bold text-amber-900">
                    ▲ Qualification Risks &amp; Verification Flags
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-amber-900/90">
                    {activeCandidate.qualificationRisks.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Skill Gap & Trainability Brief */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900">
                Skill Gap &amp; Trainability Brief
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Role Readiness:{' '}
                <span className="font-bold text-slate-900">
                  {activeCandidate.readinessScore}%{' '}
                  {activeCandidate.readinessTier === 'ROLE_READY'
                    ? 'Role Ready'
                    : 'Near Ready / Trainable'}
                </span>{' '}
                ({activeCandidate.criticalGaps} Critical Gaps)
              </p>

              <div className="mt-4 space-y-2.5">
                {activeCandidate.skillGapItems.map((gap) => (
                  <div
                    key={gap.skill}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                      gap.statusType === 'MODERATE'
                        ? 'border-amber-200 bg-amber-50/60'
                        : 'border-slate-200/80 bg-slate-50/50'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-slate-900">
                        {gap.skill}
                      </span>{' '}
                      <span className="text-slate-500">
                        ({gap.requirementType} • Target: {gap.targetLevel})
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        gap.statusType === 'MET'
                          ? 'bg-emerald-50 text-emerald-700'
                          : gap.statusType === 'MODERATE'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {gap.statusLabel}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Bottom 2-col: Audited Human Evaluation Override + Internal HR Notes */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {/* Human Override */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900">
                Audited Human Evaluation Override
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Preserves immutable baseline AI score (
                {activeCandidate.matchScore.toFixed(1)}%) alongside human
                adjustment
              </p>

              {activeCandidate.humanOverride && (
                <div className="mt-3 rounded-xl border border-purple-200 bg-[#F3EFFF] p-3 text-xs text-purple-900">
                  <p className="font-bold">
                    Active Override: {activeCandidate.humanOverride.adjustedRating}
                  </p>
                  <p className="mt-0.5">
                    {activeCandidate.humanOverride.reasonCode} —{' '}
                    {activeCandidate.humanOverride.justification}
                  </p>
                  <p className="mt-1 text-xs text-purple-700">
                    Logged by {activeCandidate.humanOverride.overriddenBy} •{' '}
                    {activeCandidate.humanOverride.overriddenAt}
                  </p>
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Adjusted Fit Rating
                  </label>
                  <select
                    value={overrideRating}
                    onChange={(e) => setOverrideRating(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    {OVERRIDE_RATINGS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Override Reason Code
                  </label>
                  <select
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    {OVERRIDE_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOverrideModalOpen(true)}
                className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                Save Audited Override
              </button>
            </section>

            {/* Internal HR Notes (Segregated) */}
            <section className="rounded-2xl border border-amber-200/80 bg-amber-50/30 p-5 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold tracking-wider text-amber-900">
                  INTERNAL HR NOTES
                </h3>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                  Invisible to Candidate
                </span>
              </div>

              <div className="mt-3 max-h-36 space-y-2.5 overflow-y-auto">
                {activeCandidate.internalNotes.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No internal collaboration notes yet.
                  </p>
                ) : (
                  activeCandidate.internalNotes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-xl bg-white p-3 text-xs text-slate-700 ring-1 ring-amber-200/60"
                    >
                      <span className="font-bold text-slate-900">
                        {note.authorName}:
                      </span>{' '}
                      {note.text}
                      <p className="mt-1 text-xs text-slate-400">
                        {note.createdAt}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handlePostNote}
                className="mt-3.5 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add internal note (@mention HR Recruiter)..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Post
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>

      {/* Modal 1: Verified CV Preview (10-07-preview-verified-cv-blue) */}
      {cvModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Verified CV • {activeCandidate.candidateName}
              </h2>
              <button
                type="button"
                onClick={() => setCvModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-700">
              <p>
                <span className="font-semibold">Experience:</span>{' '}
                {activeCandidate.experienceSummary}
              </p>
              <p>
                <span className="font-semibold">Education:</span>{' '}
                {activeCandidate.educationSummary}
              </p>
              <p>
                <span className="font-semibold">Skills:</span>{' '}
                {activeCandidate.skills.join(', ')}
              </p>
            </div>
            <div className="mt-4 rounded-xl bg-[#F3EFFF] px-3.5 py-2.5 text-xs font-medium text-purple-900">
              CV snapshot {activeCandidate.cvSnapshotId} (read only • frozen at
              application submission)
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setCvModalOpen(false)}
                className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Save Human Override (11-07-save-audited-override-blue) */}
      {overrideModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Save human override?
              </h2>
              <button
                type="button"
                onClick={() => setOverrideModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveOverride} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Adjusted fit rating
                </label>
                <select
                  value={overrideRating}
                  onChange={(e) => setOverrideRating(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                >
                  {OVERRIDE_RATINGS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Reason code
                </label>
                <select
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                >
                  {OVERRIDE_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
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
                  value={overrideJustification}
                  onChange={(e) => setOverrideJustification(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </div>

              <div className="rounded-xl bg-[#F3EFFF] px-3.5 py-2.5 text-xs text-purple-900">
                AI score {activeCandidate.matchScore.toFixed(1)}% stays
                unchanged in the record.
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setOverrideModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Save Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Stage Transition */}
      {transitionModalOpen && (
        <StageTransitionModal
          application={activeCandidate}
          job={selectedJob}
          role={role}
          onClose={() => setTransitionModalOpen(false)}
          onConfirm={({ targetStage, note, reasonCode, queueAtsUpdate }) =>
            transitionStage({
              applicationId: activeCandidate.id,
              targetStage,
              expectedVersion: activeCandidate.version,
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
