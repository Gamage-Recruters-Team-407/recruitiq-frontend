'use client';

import React, { useState } from 'react';
import { usePipeline } from '@/modules/pipeline/PipelineContext';
import {
  AnchorCategory,
  PipelinePolicySettings,
  PipelineStageConfig,
  StageKey,
} from '@/modules/pipeline/types';

const ANCHOR_OPTIONS: { value: AnchorCategory; label: string; badge: string }[] =
  [
    { value: 'ENTRY', label: 'Entry (Applied)', badge: 'bg-slate-100 text-slate-700' },
    { value: 'ACTIVE_REVIEW', label: 'Active Review', badge: 'bg-sky-50 text-sky-700' },
    { value: 'INTERVIEW', label: 'Interview / Offer', badge: 'bg-indigo-50 text-indigo-700' },
    { value: 'TERMINAL_SUCCESS', label: 'Terminal Success (Hired)', badge: 'bg-emerald-50 text-emerald-700' },
    { value: 'TERMINAL_NON_HIRE', label: 'Terminal Non-Hire (Rejected / Withdrawn)', badge: 'bg-red-50 text-red-700' },
  ];

export default function CompanyPipelineConfigPage() {
  const {
    role,
    pipelineStages,
    policySettings,
    savePipelineConfiguration,
    addCustomStage,
  } = usePipeline();

  const [stages, setStages] = useState<PipelineStageConfig[]>(pipelineStages);
  const [policy, setPolicy] = useState<PipelinePolicySettings>(policySettings);

  // Add / Edit Stage modal state
  const [stageModalOpen, setStageModalOpen] = useState(false);
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [stageLabel, setStageLabel] = useState('');
  const [stageAlias, setStageAlias] = useState('');
  const [stageAnchor, setStageAnchor] =
    useState<AnchorCategory>('ACTIVE_REVIEW');

  const openAddModal = () => {
    setEditingStageId(null);
    setStageLabel('');
    setStageAlias('Under Review');
    setStageAnchor('INTERVIEW');
    setStageModalOpen(true);
  };

  const openEditModal = (stg: PipelineStageConfig) => {
    setEditingStageId(stg.id);
    setStageLabel(stg.label);
    setStageAlias(stg.candidateAlias);
    setStageAnchor(stg.anchorCategory);
    setStageModalOpen(true);
  };

  const handleStageModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stageLabel.trim()) return;

    if (editingStageId) {
      setStages((prev) =>
        prev.map((s) =>
          s.id === editingStageId
            ? {
                ...s,
                label: stageLabel.trim(),
                shortLabel: stageLabel.trim().slice(0, 16),
                candidateAlias: stageAlias.trim() || stageLabel.trim(),
                anchorCategory: stageAnchor,
              }
            : s
        )
      );
    } else {
      addCustomStage({
        label: stageLabel.trim(),
        candidateAlias: stageAlias.trim() || stageLabel.trim(),
        anchorCategory: stageAnchor,
      });
      const newCustom: PipelineStageConfig = {
        id: `stg-local-${Date.now()}`,
        key: 'INTERVIEW_SCHEDULED',
        order: stages.length + 1,
        label: stageLabel.trim(),
        shortLabel: stageLabel.trim().slice(0, 16),
        candidateAlias: stageAlias.trim() || stageLabel.trim(),
        anchorCategory: stageAnchor,
        isCustom: true,
      };
      setStages((prev) => {
        const nonTerminal = prev.filter((s) => !s.isTerminal);
        const terminal = prev.filter((s) => s.isTerminal);
        return [...nonTerminal, newCustom, ...terminal].map((s, idx) => ({
          ...s,
          order: idx + 1,
        }));
      });
    }
    setStageModalOpen(false);
  };

  const moveStage = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= stages.length) return;
    if (stages[index].isTerminal || stages[targetIndex].isTerminal) return;
    const copy = [...stages];
    const [removed] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, removed);
    setStages(copy.map((s, idx) => ({ ...s, order: idx + 1 })));
  };

  const handleSaveAll = () => {
    savePipelineConfiguration({ stages, policy });
  };

  const handleDiscard = () => {
    setStages(pipelineStages);
    setPolicy(policySettings);
  };

  return (
    <div className="w-full space-y-6">
      {/* Header (matching requirement settings screenshot) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            RecruitIQ / Administration / Company Pipeline Configuration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Company Pipeline Configuration
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Company-wide default hiring pipeline stages, mandatory system anchor
            mappings, SLA aging thresholds, and governance rules (FR-PIP-002 &amp;
            FR-PIP-007).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDiscard}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700"
          >
            Save changes
          </button>
        </div>
      </div>

      {role !== 'COMPANY_ADMIN' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
          <strong>Role Notice:</strong> Per SRS Section 15.6, customizing tenant
          pipeline templates is restricted to <strong>Company Admin</strong>.
          You can switch to <em>Company Admin</em> in the sidebar to test admin
          permissions.
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Default Hiring Pipeline Stage Editor */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs xl:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Default hiring pipeline
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Every custom stage must map to a mandatory System Anchor
                Category so cross-tenant Analytics KPIs remain consistent.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="shrink-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              + Add stage
            </button>
          </div>

          <div className="mt-5 space-y-2.5">
            {stages.map((stg, idx) => {
              const anchorMeta =
                ANCHOR_OPTIONS.find((a) => a.value === stg.anchorCategory) ??
                ANCHOR_OPTIONS[1];
              return (
                <div
                  key={stg.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/40 px-4 py-3 transition-colors hover:bg-white"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F172A] text-xs font-bold text-white">
                      {stg.order}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {stg.label}
                        {stg.isCustom && (
                          <span className="ml-2 rounded bg-blue-50 px-1.5 py-0.5 text-xs font-semibold text-blue-700">
                            Custom
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">
                        Candidate Alias: <strong>{stg.candidateAlias}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${anchorMeta.badge}`}
                    >
                      {anchorMeta.label}
                    </span>

                    {!stg.isTerminal && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveStage(idx, -1)}
                          disabled={idx === 0}
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-xs text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          title="Move up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStage(idx, 1)}
                          disabled={
                            idx >= stages.length - 1 ||
                            Boolean(stages[idx + 1]?.isTerminal)
                          }
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-xs text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                          title="Move down"
                        >
                          ↓
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditModal(stg)}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Pipeline SLA, Blind Screening & Governance Policies */}
        <div className="space-y-5 xl:col-span-5">
          {/* SLA Aging Thresholds (FR-PIP-007) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">
              SLA Aging &amp; Bottleneck Alerts
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Configure elapsed business days before candidate cards display
              Amber warning and Red overdue badges (FR-PIP-007).
            </p>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Amber Warning (days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={policy.slaAmberDays}
                  onChange={(e) =>
                    setPolicy({
                      ...policy,
                      slaAmberDays: Number(e.target.value),
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Red Overdue Alert (days)
                </label>
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={policy.slaRedDays}
                  onChange={(e) =>
                    setPolicy({ ...policy, slaRedDays: Number(e.target.value) })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </section>

          {/* Blind Screening & Unmasking */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">
              Blind Screening &amp; Unmasking Gate
            </h2>
            <div className="mt-4 space-y-4">
              <label className="flex items-center justify-between gap-3 text-xs text-slate-700">
                <span>
                  <strong className="block text-slate-900">
                    Enable Blind Screening Mode
                  </strong>
                  Mask name, photo, gender, and contact details during initial
                  screening
                </span>
                <input
                  type="checkbox"
                  checked={policy.blindScreeningEnabled}
                  onChange={(e) =>
                    setPolicy({
                      ...policy,
                      blindScreeningEnabled: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Automatic Unmasking Stage (BR-010)
                </label>
                <select
                  value={policy.blindUnmaskStage}
                  onChange={(e) =>
                    setPolicy({
                      ...policy,
                      blindUnmaskStage: e.target.value as StageKey,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900"
                >
                  <option value="SHORTLISTED">Shortlisted</option>
                  <option value="TECHNICAL_ASSESSMENT">
                    Technical Assessment
                  </option>
                  <option value="INTERVIEW_SCHEDULED">
                    Interview Scheduled
                  </option>
                </select>
              </div>
            </div>
          </section>

          {/* Rejection & Headcount Auto-Closure Governance */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">
              Rejection &amp; Auto-Closure Governance
            </h2>
            <div className="mt-4 space-y-3.5 text-xs text-slate-700">
              <label className="flex items-center justify-between gap-3">
                <span>
                  <strong className="block text-slate-900">
                    Delayed Rejection Dispatch ({policy.delayedRejectionHours}h
                    cooling window)
                  </strong>
                  Hold automated rejection emails to allow accidental-click
                  reopening
                </span>
                <input
                  type="checkbox"
                  checked={policy.delayedRejectionEnabled}
                  onChange={(e) =>
                    setPolicy({
                      ...policy,
                      delayedRejectionEnabled: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
              </label>

              <label className="flex items-center justify-between gap-3">
                <span>
                  <strong className="block text-slate-900">
                    Auto-Prompt Requisition Closure on Headcount Fill
                  </strong>
                  Trigger closure workflow when Filled Headcount equals Target
                  Openings
                </span>
                <input
                  type="checkbox"
                  checked={policy.autoCloseOnHeadcountFilled}
                  onChange={(e) =>
                    setPolicy({
                      ...policy,
                      autoCloseOnHeadcountFilled: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
              </label>

              <label className="flex items-center justify-between gap-3">
                <span>
                  <strong className="block text-slate-900">
                    Release Candidate Skill Gap Report on Rejection
                  </strong>
                  Provide constructive upskilling guidance per FR-SGA-005
                </span>
                <input
                  type="checkbox"
                  checked={policy.releaseSkillGapOnRejection}
                  onChange={(e) =>
                    setPolicy({
                      ...policy,
                      releaseSkillGapOnRejection: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
              </label>
            </div>
          </section>
        </div>
      </div>

      {/* Add / Edit Stage Modal */}
      {stageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-200">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingStageId ? 'Edit Pipeline Stage' : 'Add Custom Stage'}
              </h2>
              <button
                type="button"
                onClick={() => setStageModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleStageModalSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Internal Stage Label <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={stageLabel}
                  onChange={(e) => setStageLabel(e.target.value)}
                  placeholder="e.g., Executive Final Panel"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Candidate-Facing Status Alias
                </label>
                <input
                  type="text"
                  value={stageAlias}
                  onChange={(e) => setStageAlias(e.target.value)}
                  placeholder="e.g., Interview Stage"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mandatory System Anchor Category (FR-PIP-002){' '}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={stageAnchor}
                  onChange={(e) =>
                    setStageAnchor(e.target.value as AnchorCategory)
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
                >
                  {ANCHOR_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setStageModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  {editingStageId ? 'Update Stage' : 'Add Stage'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
