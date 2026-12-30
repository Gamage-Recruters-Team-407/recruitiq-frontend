'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { pipelineApi } from './pipeline.api';
import {
  DEFAULT_PIPELINE_STAGES,
  getStageConfig,
  isValidTransition,
} from './state-machine';
import {
  AnchorCategory,
  JobOfferRecord,
  JobRequisitionSummary,
  PipelineApplication,
  PipelinePolicySettings,
  PipelineStageConfig,
  RejectionReasonCode,
  StageKey,
  ToastMessage,
  UserRole,
} from './types';

export const DEFAULT_POLICY_SETTINGS: PipelinePolicySettings = {
  slaAmberDays: 5,
  slaRedDays: 10,
  delayedRejectionHours: 24,
  delayedRejectionEnabled: true,
  autoCloseOnHeadcountFilled: true,
  blindScreeningEnabled: true,
  blindUnmaskStage: 'SHORTLISTED',
  releaseSkillGapOnRejection: true,
};

const EMPTY_JOB: JobRequisitionSummary = {
  id: '',
  code: '—',
  title: 'No Requisition Selected',
  department: '—',
  requirementVersion: 1,
  status: 'PUBLISHED',
  targetHeadcount: 0,
  filledHeadcount: 0,
  blindScreeningEnabled: true,
  blindUnmaskStage: 'SHORTLISTED',
  stageCounts: {
    APPLIED: 0,
    AI_SCREENED: 0,
    SHORTLISTED: 0,
    TECHNICAL_ASSESSMENT: 0,
    INTERVIEW_SCHEDULED: 0,
    INTERVIEW_COMPLETED: 0,
    OFFER_EXTENDED: 0,
    HIRED: 0,
    REJECTED: 0,
    WITHDRAWN: 0,
  },
};

interface PipelineContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  loading: boolean;
  error: string | null;
  refreshPipeline: () => Promise<void>;
  requisitions: JobRequisitionSummary[];
  selectedJobId: string;
  setSelectedJobId: (id: string) => void;
  selectedJob: JobRequisitionSummary;
  applications: PipelineApplication[];
  jobApplications: PipelineApplication[];
  offers: JobOfferRecord[];
  jobOffers: JobOfferRecord[];
  pipelineStages: PipelineStageConfig[];
  policySettings: PipelinePolicySettings;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  transitionStage: (params: {
    applicationId: string;
    targetStage: StageKey;
    expectedVersion: number;
    note?: string;
    reasonCode?: RejectionReasonCode;
    queueAtsUpdate?: boolean;
  }) => { ok: boolean; error?: string };
  bulkAction: (params: {
    applicationIds: string[];
    action: 'ADVANCE' | 'REJECT' | 'ASSIGN_TAG' | 'SEND_EMAIL';
    targetStage?: StageKey;
    reasonCode?: RejectionReasonCode;
    note?: string;
    tag?: string;
    delayedDispatch?: boolean;
    releaseSkillGap?: boolean;
  }) => { ok: boolean; error?: string };
  reopenApplication: (params: {
    applicationId: string;
    restoreStage: StageKey;
    justification: string;
  }) => { ok: boolean; error?: string };
  saveHumanOverride: (params: {
    applicationId: string;
    adjustedRating: string;
    reasonCode: string;
    justification: string;
  }) => void;
  addInternalNote: (params: { applicationId: string; text: string }) => void;
  approveFinalDecision: (params: {
    applicationId: string;
    recommendation: string;
    roleGrade: string;
    proposedStart: string;
    rationale: string;
  }) => void;
  markSilverMedalist: (applicationId: string) => void;
  issueNewOffer: (params: {
    applicationId: string;
    roleGrade: string;
    acceptanceDeadline: string;
    proposedStart: string;
    compensationBand: string;
    notes: string;
  }) => void;
  recordOfferOutcome: (params: {
    offerId: string;
    outcome: 'ACCEPTED_HIRED' | 'OFFER_DECLINED';
  }) => void;
  closeRequisitionFilled: (jobId: string) => void;
  savePipelineConfiguration: (params: {
    stages: PipelineStageConfig[];
    policy: PipelinePolicySettings;
  }) => void;
  addCustomStage: (params: {
    label: string;
    candidateAlias: string;
    anchorCategory: AnchorCategory;
  }) => void;
}

const PipelineContext = createContext<PipelineContextValue | null>(null);

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const maybeAxios = err as {
      response?: { data?: { message?: string; error?: string } };
      message?: string;
    };
    return (
      maybeAxios.response?.data?.message ||
      maybeAxios.response?.data?.error ||
      maybeAxios.message ||
      fallback
    );
  }
  return fallback;
}

export function PipelineProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>('HIRING_MANAGER');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [requisitions, setRequisitions] = useState<JobRequisitionSummary[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [applications, setApplications] = useState<PipelineApplication[]>([]);
  const [offers, setOffers] = useState<JobOfferRecord[]>([]);
  const [pipelineStages, setPipelineStages] = useState<PipelineStageConfig[]>(
    DEFAULT_PIPELINE_STAGES
  );
  const [policySettings, setPolicySettings] = useState<PipelinePolicySettings>(
    DEFAULT_POLICY_SETTINGS
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const selectedJob =
    requisitions.find((r) => r.id === selectedJobId) ??
    requisitions[0] ??
    EMPTY_JOB;

  const jobApplications = selectedJob.id
    ? applications.filter((app) => app.jobId === selectedJob.id)
    : [];

  const jobOffers = selectedJob.id
    ? offers.filter((o) => o.jobId === selectedJob.id)
    : [];

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const loadJobBoard = useCallback(async (jobId: string) => {
    if (!jobId) {
      setApplications([]);
      setOffers([]);
      return;
    }
    try {
      const res = await pipelineApi.getJobPipeline(jobId);
      setApplications(res.applications);
      setOffers(res.offers ?? []);
    } catch (err) {
      setApplications([]);
      setOffers([]);
      setError(
        getErrorMessage(err, 'Unable to load recruitment pipeline from API.')
      );
    }
  }, []);

  const refreshPipeline = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [jobsRes, templateRes] = await Promise.allSettled([
        pipelineApi.getRequisitions(),
        pipelineApi.getPipelineTemplates(),
      ]);

      if (templateRes.status === 'fulfilled' && templateRes.value) {
        if (templateRes.value.stages?.length) {
          setPipelineStages(templateRes.value.stages);
        }
        if (templateRes.value.policy) {
          setPolicySettings(templateRes.value.policy);
        }
      }

      if (jobsRes.status === 'fulfilled') {
        const list = jobsRes.value;
        setRequisitions(list);
        const activeId =
          selectedJobId && list.some((j) => j.id === selectedJobId)
            ? selectedJobId
            : list[0]?.id ?? '';
        setSelectedJobId(activeId);
        if (activeId) {
          await loadJobBoard(activeId);
        } else {
          setApplications([]);
          setOffers([]);
        }
      } else {
        setRequisitions([]);
        setApplications([]);
        setOffers([]);
        setError(
          getErrorMessage(
            jobsRes.reason,
            'Backend API unavailable. Start recruitiq-backend to load live pipeline data.'
          )
        );
      }
    } finally {
      setLoading(false);
    }
  }, [selectedJobId, loadJobBoard]);

  useEffect(() => {
    void refreshPipeline();
  }, [refreshPipeline]);

  const handleSelectJobId = useCallback(
    (id: string) => {
      setSelectedJobId(id);
      void loadJobBoard(id);
    },
    [loadJobBoard]
  );

  const transitionStage: PipelineContextValue['transitionStage'] = useCallback(
    ({
      applicationId,
      targetStage,
      expectedVersion,
      note,
      reasonCode,
      queueAtsUpdate,
    }) => {
      const app = applications.find((a) => a.id === applicationId);
      if (!app) return { ok: false, error: 'Application not found.' };

      if (app.version !== expectedVersion) {
        return {
          ok: false,
          error: `Concurrency conflict: expected v${expectedVersion}, current is v${app.version}. Please refresh.`,
        };
      }

      if (!isValidTransition(app.currentStage, targetStage)) {
        return {
          ok: false,
          error: `Invalid transition: ${getStageConfig(app.currentStage).label} -> ${getStageConfig(targetStage).label}.`,
        };
      }

      if (targetStage === 'REJECTED' && !reasonCode) {
        return {
          ok: false,
          error: 'A standardized Rejection Reason Code is mandatory (BR-014).',
        };
      }

      const promise =
        targetStage === 'REJECTED' && reasonCode
          ? pipelineApi.rejectApplication({
              applicationId,
              expectedVersion,
              reasonCode,
              note,
            })
          : pipelineApi.transitionStage({
              applicationId,
              targetStage,
              expectedVersion,
              note,
              queueAtsUpdate,
            });

      void promise
        .then(() => {
          addToast({
            title: `Stage updated: ${getStageConfig(targetStage).label}`,
            description: 'Synced with backend and recorded in audit trail.',
            variant: 'success',
          });
          return refreshPipeline();
        })
        .catch((err) => {
          addToast({
            title: 'Stage transition failed',
            description: getErrorMessage(err, 'Backend request failed.'),
            variant: 'error',
          });
        });

      return { ok: true };
    },
    [applications, addToast, refreshPipeline]
  );

  const bulkAction: PipelineContextValue['bulkAction'] = useCallback(
    (params) => {
      if (params.applicationIds.length === 0) {
        return { ok: false, error: 'Select at least one candidate.' };
      }
      if (params.action === 'REJECT' && !params.reasonCode) {
        return {
          ok: false,
          error: 'A standardized Rejection Reason Code is mandatory (BR-014).',
        };
      }

      void pipelineApi
        .bulkAction(params)
        .then(() => {
          addToast({
            title: 'Bulk action completed',
            description: `Updated ${params.applicationIds.length} application(s).`,
            variant: 'success',
          });
          return refreshPipeline();
        })
        .catch((err) => {
          addToast({
            title: 'Bulk action failed',
            description: getErrorMessage(err, 'Backend request failed.'),
            variant: 'error',
          });
        });

      return { ok: true };
    },
    [addToast, refreshPipeline]
  );

  const reopenApplication: PipelineContextValue['reopenApplication'] =
    useCallback(
      ({ applicationId, restoreStage, justification }) => {
        if (!justification.trim()) {
          return {
            ok: false,
            error: 'Mandatory justification note is required.',
          };
        }

        void pipelineApi
          .reopenApplication({ applicationId, restoreStage, justification })
          .then(() => {
            addToast({
              title: 'Application reopened',
              description: `Restored to ${getStageConfig(restoreStage).label}.`,
              variant: 'success',
            });
            return refreshPipeline();
          })
          .catch((err) => {
            addToast({
              title: 'Reopen failed',
              description: getErrorMessage(err, 'Backend request failed.'),
              variant: 'error',
            });
          });

        return { ok: true };
      },
      [addToast, refreshPipeline]
    );

  const saveHumanOverride: PipelineContextValue['saveHumanOverride'] =
    useCallback(
      (params) => {
        void pipelineApi
          .saveHumanOverride(params)
          .then(() => {
            addToast({
              title: 'Human override saved',
              description: 'Logged alongside immutable baseline AI score.',
              variant: 'success',
            });
            return refreshPipeline();
          })
          .catch((err) => {
            addToast({
              title: 'Failed to save override',
              description: getErrorMessage(err, 'Backend request failed.'),
              variant: 'error',
            });
          });
      },
      [addToast, refreshPipeline]
    );

  const addInternalNote: PipelineContextValue['addInternalNote'] = useCallback(
    (params) => {
      if (!params.text.trim()) return;
      void pipelineApi
        .addInternalNote(params)
        .then(() => {
          addToast({
            title: 'Note posted',
            description: 'Internal only. Candidates cannot see it.',
            variant: 'success',
          });
          return refreshPipeline();
        })
        .catch((err) => {
          addToast({
            title: 'Failed to post note',
            description: getErrorMessage(err, 'Backend request failed.'),
            variant: 'error',
          });
        });
    },
    [addToast, refreshPipeline]
  );

  const approveFinalDecision: PipelineContextValue['approveFinalDecision'] =
    useCallback(
      ({ applicationId, roleGrade, proposedStart, rationale }) => {
        void pipelineApi
          .createOffer({
            applicationId,
            roleGrade,
            acceptanceDeadline: '',
            proposedStart,
            compensationBand: '',
            notes: rationale,
          })
          .then(() => {
            addToast({
              title: 'Approved & routed to Offer Management',
              description: 'Decision logged and scorecards locked.',
              variant: 'success',
            });
            return refreshPipeline();
          })
          .catch((err) => {
            addToast({
              title: 'Decision submission failed',
              description: getErrorMessage(err, 'Backend request failed.'),
              variant: 'error',
            });
          });
      },
      [addToast, refreshPipeline]
    );

  const markSilverMedalist: PipelineContextValue['markSilverMedalist'] =
    useCallback(
      (applicationId) => {
        void pipelineApi
          .bulkAction({
            applicationIds: [applicationId],
            action: 'ASSIGN_TAG',
            tag: 'Silver Medalist',
          })
          .then(() => {
            addToast({
              title: 'Saved to shortlist',
              description: 'Marked as Silver Medalist.',
              variant: 'success',
            });
            return refreshPipeline();
          })
          .catch((err) => {
            addToast({
              title: 'Action failed',
              description: getErrorMessage(err, 'Backend request failed.'),
              variant: 'error',
            });
          });
      },
      [addToast, refreshPipeline]
    );

  const issueNewOffer: PipelineContextValue['issueNewOffer'] = useCallback(
    (params) => {
      void pipelineApi
        .createOffer(params)
        .then(() => {
          addToast({
            title: 'Offer issued',
            description: 'Candidate advanced to Offer Extended.',
            variant: 'success',
          });
          return refreshPipeline();
        })
        .catch((err) => {
          addToast({
            title: 'Offer creation failed',
            description: getErrorMessage(err, 'Backend request failed.'),
            variant: 'error',
          });
        });
    },
    [addToast, refreshPipeline]
  );

  const recordOfferOutcome: PipelineContextValue['recordOfferOutcome'] =
    useCallback(
      ({ offerId, outcome }) => {
        const offer = offers.find((o) => o.id === offerId);
        if (!offer) return;
        const promise =
          outcome === 'ACCEPTED_HIRED'
            ? pipelineApi.hireApplication({
                applicationId: offer.applicationId,
                offerId,
              })
            : pipelineApi.rejectApplication({
                applicationId: offer.applicationId,
                expectedVersion: 1,
                reasonCode: 'OFFER_DECLINED',
                note: 'Offer declined by candidate.',
              });

        void promise
          .then(() => {
            addToast({
              title:
                outcome === 'ACCEPTED_HIRED'
                  ? 'Offer Accepted → Hired'
                  : 'Offer Declined',
              description: 'Updated in backend and headcount recalculated.',
              variant: 'success',
            });
            return refreshPipeline();
          })
          .catch((err) => {
            addToast({
              title: 'Failed to record offer outcome',
              description: getErrorMessage(err, 'Backend request failed.'),
              variant: 'error',
            });
          });
      },
      [offers, addToast, refreshPipeline]
    );

  const closeRequisitionFilled: PipelineContextValue['closeRequisitionFilled'] =
    useCallback(
      (jobId) => {
        void pipelineApi
          .closeJobFilled(jobId)
          .then(() => {
            addToast({
              title: 'Requisition Closed (Filled)',
              description: 'Job requisition marked Closed (Filled).',
              variant: 'success',
            });
            return refreshPipeline();
          })
          .catch((err) => {
            addToast({
              title: 'Failed to close requisition',
              description: getErrorMessage(err, 'Backend request failed.'),
              variant: 'error',
            });
          });
      },
      [addToast, refreshPipeline]
    );

  const savePipelineConfiguration: PipelineContextValue['savePipelineConfiguration'] =
    useCallback(
      (params) => {
        void pipelineApi
          .savePipelineTemplate(params)
          .then((saved) => {
            setPipelineStages(saved.stages);
            setPolicySettings(saved.policy);
            addToast({
              title: 'Pipeline configuration saved',
              description: 'Tenant pipeline template updated.',
              variant: 'success',
            });
          })
          .catch((err) => {
            addToast({
              title: 'Failed to save configuration',
              description: getErrorMessage(err, 'Backend request failed.'),
              variant: 'error',
            });
          });
      },
      [addToast]
    );

  const addCustomStage: PipelineContextValue['addCustomStage'] = useCallback(
    ({ label, candidateAlias, anchorCategory }) => {
      const nextStage: PipelineStageConfig = {
        id: `stg-custom-${Date.now()}`,
        key: 'INTERVIEW_SCHEDULED',
        order: pipelineStages.length + 1,
        label,
        shortLabel: label.slice(0, 16),
        candidateAlias,
        anchorCategory,
        isCustom: true,
      };
      setPipelineStages((prev) => {
        const nonTerminal = prev.filter((s) => !s.isTerminal);
        const terminal = prev.filter((s) => s.isTerminal);
        return [...nonTerminal, nextStage, ...terminal].map((s, idx) => ({
          ...s,
          order: idx + 1,
        }));
      });
    },
    [pipelineStages.length]
  );

  return (
    <PipelineContext.Provider
      value={{
        role,
        setRole,
        loading,
        error,
        refreshPipeline,
        requisitions,
        selectedJobId,
        setSelectedJobId: handleSelectJobId,
        selectedJob,
        applications,
        jobApplications,
        offers,
        jobOffers,
        pipelineStages,
        policySettings,
        toasts,
        dismissToast,
        addToast,
        transitionStage,
        bulkAction,
        reopenApplication,
        saveHumanOverride,
        addInternalNote,
        approveFinalDecision,
        markSilverMedalist,
        issueNewOffer,
        recordOfferOutcome,
        closeRequisitionFilled,
        savePipelineConfiguration,
        addCustomStage,
      }}
    >
      {children}
    </PipelineContext.Provider>
  );
}

export function usePipeline() {
  const ctx = useContext(PipelineContext);
  if (!ctx) {
    throw new Error('usePipeline must be used within PipelineProvider');
  }
  return ctx;
}
