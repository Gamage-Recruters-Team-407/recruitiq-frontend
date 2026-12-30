'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePipeline } from '@/modules/pipeline/PipelineContext';
import { JobOfferRecord, OfferStatus } from '@/modules/pipeline/types';

const OFFER_STATUS_STYLES: Record<OfferStatus, { label: string; cls: string }> =
  {
    ON_HOLD_HR: {
      label: 'On Hold (HR)',
      cls: 'bg-[#F3EFFF] text-purple-800 ring-1 ring-purple-200',
    },
    OFFER_EXTENDED: {
      label: 'Offer Extended (Pending)',
      cls: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    },
    ACCEPTED_HIRED: {
      label: '✓ Accepted → Hired',
      cls: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    },
    OFFER_DECLINED: {
      label: '✕ Offer Declined',
      cls: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    },
  };

export default function JobOfferManagementPage() {
  const {
    role,
    selectedJob,
    jobOffers,
    jobApplications,
    issueNewOffer,
    recordOfferOutcome,
    closeRequisitionFilled,
  } = usePipeline();

  const isHiringManager = role === 'HIRING_MANAGER';

  const [selectedOfferId, setSelectedOfferId] = useState<string>(
    jobOffers[1]?.id ?? jobOffers[0]?.id ?? ''
  );
  const activeOffer: JobOfferRecord | undefined = useMemo(
    () => jobOffers.find((o) => o.id === selectedOfferId) ?? jobOffers[0],
    [jobOffers, selectedOfferId]
  );

  const [viewModalOffer, setViewModalOffer] = useState<JobOfferRecord | null>(
    null
  );
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Create offer form state (HR Recruiter)
  const eligibleCandidates = jobApplications.filter((a) =>
    ['INTERVIEW_COMPLETED', 'SHORTLISTED', 'TECHNICAL_ASSESSMENT'].includes(
      a.currentStage
    )
  );
  const [newAppId, setNewAppId] = useState(eligibleCandidates[0]?.id ?? '');
  const [newRoleGrade, setNewRoleGrade] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newComp, setNewComp] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const fillPct =
    selectedJob.targetHeadcount > 0
      ? Math.min(
          100,
          Math.round(
            (selectedJob.filledHeadcount / selectedJob.targetHeadcount) * 100
          )
        )
      : 0;
  const headcountMet =
    selectedJob.targetHeadcount > 0 &&
    selectedJob.filledHeadcount >= selectedJob.targetHeadcount;

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppId) return;
    issueNewOffer({
      applicationId: newAppId,
      roleGrade: newRoleGrade,
      acceptanceDeadline: newDeadline,
      proposedStart: newStart,
      compensationBand: newComp,
      notes: newNotes,
    });
    setCreateModalOpen(false);
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            RecruitIQ / Final Decision &amp; Audit / Job Offer Management
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Job Offer &amp; Headcount Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-700">
            {selectedJob.code} • Target Openings: {selectedJob.targetHeadcount}
          </span>
          {!isHiringManager && selectedJob.status === 'PUBLISHED' && (
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-2xs hover:bg-blue-700"
            >
              + Issue New Offer
            </button>
          )}
          <Link
            href="/pipeline/decisions"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
          >
            Back to Hiring Decisions
          </Link>
        </div>
      </div>

      {/* Headcount Fulfillment Tracker Navy Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F2352] via-[#152D66] to-[#1A3578] p-6 text-white shadow-md">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-wider text-teal-300">
              HEADCOUNT FULFILLMENT TRACKER
            </p>
            <h2 className="mt-1 text-xl font-bold">
              {selectedJob.code} — {selectedJob.title}
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              {selectedJob.filledHeadcount} of {selectedJob.targetHeadcount}{' '}
              positions Filled (Hired) •{' '}
              {jobOffers.filter((o) => o.status === 'OFFER_EXTENDED').length}{' '}
              Offer Pending Acceptance • Status:{' '}
              <strong className="text-white">{selectedJob.status}</strong>
            </p>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-right">
              <p className="text-2xl font-extrabold">
                {selectedJob.filledHeadcount} / {selectedJob.targetHeadcount}{' '}
                Filled
              </p>
              <p className="text-xs text-slate-300">
                Auto-prompts Requisition Closure at{' '}
                {selectedJob.targetHeadcount}/{selectedJob.targetHeadcount}
              </p>
            </div>
            <div className="h-2.5 w-32 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-teal-400 transition-all"
                style={{ width: `${fillPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Auto-Closure Prompt when Headcount Filled (FR-PIP-005) */}
        {headcountMet && selectedJob.status === 'PUBLISHED' && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-teal-400/40 bg-teal-500/15 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-teal-100">
              <strong>Target Headcount Reached ({selectedJob.filledHeadcount}/{selectedJob.targetHeadcount}):</strong>{' '}
              Requisition {selectedJob.code} is ready to transition to{' '}
              <strong>Closed (Filled)</strong> and notify remaining active
              applicants cleanly.
            </p>
            {!isHiringManager && (
              <button
                type="button"
                onClick={() => closeRequisitionFilled(selectedJob.id)}
                className="shrink-0 rounded-xl bg-teal-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-teal-300"
              >
                Close Requisition (Filled)
              </button>
            )}
          </div>
        )}
      </section>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Department Job Offers Register */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-8">
          <h2 className="text-base font-bold text-slate-900">
            Department Job Offers Register
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Track Offer Extended, Offer Accepted → Hired, and Offer Declined
            dispositions
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold tracking-wider text-slate-400">
                  <th className="pb-3 pr-3">OFFER REF</th>
                  <th className="pb-3 px-3">CANDIDATE</th>
                  <th className="pb-3 px-3">ISSUE DATE</th>
                  <th className="pb-3 px-3">ACCEPTANCE DEADLINE</th>
                  <th className="pb-3 px-3">PROPOSED START</th>
                  <th className="pb-3 px-3">OFFER STATUS</th>
                  <th className="pb-3 pl-3 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobOffers.map((offer) => {
                  const isSelected = activeOffer?.id === offer.id;
                  const badge = OFFER_STATUS_STYLES[offer.status];
                  return (
                    <tr
                      key={offer.id}
                      onClick={() => setSelectedOfferId(offer.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-4 pr-3 font-bold text-slate-900">
                        {offer.offerRef}
                      </td>
                      <td className="py-4 px-3">
                        <p className="font-bold text-slate-900">
                          {offer.candidateName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {offer.jobCode} • {offer.roleGrade}
                        </p>
                      </td>
                      <td className="py-4 px-3 text-slate-600">
                        {offer.issueDate ?? '—'}
                      </td>
                      <td className="py-4 px-3 text-slate-600">
                        {offer.acceptanceDeadline ?? '—'}
                      </td>
                      <td className="py-4 px-3 text-slate-600">
                        {offer.proposedStart}
                      </td>
                      <td className="py-4 px-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-4 pl-3 text-right">
                        {offer.status === 'ACCEPTED_HIRED' ? (
                          <Link
                            href="/pipeline/activity"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Audit Log
                          </Link>
                        ) : offer.status === 'OFFER_DECLINED' ? (
                          <span className="text-xs text-slate-400">
                            Closed (Declined)
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOfferId(offer.id);
                              setViewModalOffer(offer);
                            }}
                            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                              isSelected
                                ? 'bg-[#2563EB] text-white hover:bg-blue-700'
                                : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                            }`}
                          >
                            View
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

        {/* Right: Offer Detail Panel */}
        <aside className="xl:col-span-4">
          {activeOffer && (
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                  OFFER_STATUS_STYLES[activeOffer.status].cls
                }`}
              >
                {activeOffer.status === 'OFFER_EXTENDED'
                  ? 'Pending Candidate Response'
                  : OFFER_STATUS_STYLES[activeOffer.status].label}
              </span>

              <h2 className="mt-3 text-base font-bold text-slate-900">
                Offer Detail: {activeOffer.offerRef}
              </h2>

              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Candidate</dt>
                  <dd className="font-bold text-slate-900">
                    {activeOffer.candidateName} ({activeOffer.candidateCode})
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Offer Issue Date</dt>
                  <dd className="font-bold text-slate-900">
                    {activeOffer.issueDate ?? 'Not yet issued'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Target Acceptance Deadline</dt>
                  <dd className="font-bold text-slate-900">
                    {activeOffer.acceptanceDeadline ?? 'Pending'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Proposed Compensation Band</dt>
                  <dd className="font-bold text-slate-900">
                    {activeOffer.compensationBand}
                  </dd>
                </div>
              </dl>

              <div className="mt-4">
                <p className="text-xs font-bold text-slate-800">
                  Internal Offer Reference Notes
                </p>
                <div className="mt-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                  {activeOffer.notes}
                </div>
              </div>

              {/* HR Recruiter Outcome Execution vs HM Read-Only */}
              {!isHiringManager &&
              (activeOffer.status === 'OFFER_EXTENDED' ||
                activeOffer.status === 'ON_HOLD_HR') ? (
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    onClick={() =>
                      recordOfferOutcome({
                        offerId: activeOffer.id,
                        outcome: 'ACCEPTED_HIRED',
                      })
                    }
                    className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Record Offer Accepted → Hired (+1 Headcount)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      recordOfferOutcome({
                        offerId: activeOffer.id,
                        outcome: 'OFFER_DECLINED',
                      })
                    }
                    className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                  >
                    Record Offer Declined → Rejected
                  </button>
                </div>
              ) : (
                <p className="mt-4 text-xs font-semibold text-slate-600">
                  {isHiringManager
                    ? 'HR records the final offer outcome.'
                    : 'Final disposition recorded.'}
                </p>
              )}

              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-600">
                <strong className="text-slate-800">Auto-Closure Rule:</strong>{' '}
                Once Filled Headcount == Target Openings (
                {selectedJob.targetHeadcount}/{selectedJob.targetHeadcount}),
                RecruitIQ prompts HR to transition {selectedJob.code} to{' '}
                <strong className="text-slate-800">Closed (Filled)</strong> and
                notify remaining active applicants cleanly.
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* View Offer Modal (15-10-view-offer-blue) */}
      {viewModalOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Offer {viewModalOffer.offerRef}
              </h2>
              <button
                type="button"
                onClick={() => setViewModalOffer(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <div className="mt-3 space-y-1.5 text-sm text-slate-700">
              <p className="font-medium">
                {viewModalOffer.candidateName} •{' '}
                {OFFER_STATUS_STYLES[viewModalOffer.status].label}
              </p>
              <p>
                Issued {viewModalOffer.issueDate ?? 'Pending'} • Deadline{' '}
                {viewModalOffer.acceptanceDeadline ?? 'TBD'}
              </p>
              <p>Proposed start: {viewModalOffer.proposedStart}</p>
            </div>
            <div className="mt-4 rounded-xl bg-[#F3EFFF] px-3.5 py-2.5 text-xs text-purple-900">
              {isHiringManager
                ? 'View only. HR records the outcome.'
                : 'Switch to Offer Detail panel to record Accepted/Declined outcome.'}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewModalOffer(null)}
                className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HR Recruiter: Issue New Offer Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Issue New Job Offer
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOffer} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Finalist Candidate
                </label>
                <select
                  value={newAppId}
                  onChange={(e) => setNewAppId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  {eligibleCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.candidateName} ({c.referenceCode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Role / Grade
                  </label>
                  <input
                    type="text"
                    value={newRoleGrade}
                    onChange={(e) => setNewRoleGrade(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Compensation Band
                  </label>
                  <input
                    type="text"
                    value={newComp}
                    onChange={(e) => setNewComp(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Acceptance Deadline
                  </label>
                  <input
                    type="text"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Proposed Start Date
                  </label>
                  <input
                    type="text"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Internal Offer Reference Notes
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Issue Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
