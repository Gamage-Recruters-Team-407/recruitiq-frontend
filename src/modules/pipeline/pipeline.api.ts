import axios from 'axios';
import {
  JobOfferRecord,
  JobRequisitionSummary,
  PipelineApplication,
  PipelinePolicySettings,
  PipelineStageConfig,
  RejectionReasonCode,
  StageKey,
} from './types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') ||
  'http://127.0.0.1:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface PipelineTemplatePayload {
  stages: PipelineStageConfig[];
  policy: PipelinePolicySettings;
}

export const pipelineApi = {
  async getRequisitions(): Promise<JobRequisitionSummary[]> {
    const { data } = await api.get<{ data?: JobRequisitionSummary[] } | JobRequisitionSummary[]>(
      '/api/jobs'
    );
    return Array.isArray(data) ? data : data.data ?? [];
  },

  async getPipelineTemplates(): Promise<PipelineTemplatePayload | null> {
    const { data } = await api.get<{ data?: PipelineTemplatePayload } | PipelineTemplatePayload>(
      '/api/pipeline/templates'
    );
    if (!data) return null;
    if ('stages' in data) {
      return data;
    }
    return data.data ?? null;
  },

  async savePipelineTemplate(
    payload: PipelineTemplatePayload
  ): Promise<PipelineTemplatePayload> {
    const { data } = await api.post<{ data?: PipelineTemplatePayload } | PipelineTemplatePayload>(
      '/api/pipeline/templates',
      payload
    );
    return 'data' in data && data.data ? data.data : (data as PipelineTemplatePayload);
  },

  async getJobPipeline(jobId: string): Promise<{
    applications: PipelineApplication[];
    offers?: JobOfferRecord[];
  }> {
    const { data } = await api.get<
      | { data?: { applications?: PipelineApplication[]; offers?: JobOfferRecord[] } }
      | { applications?: PipelineApplication[]; offers?: JobOfferRecord[] }
    >(`/api/jobs/${encodeURIComponent(jobId)}/pipeline`);
    const body = 'data' in data && data.data ? data.data : (data as { applications?: PipelineApplication[]; offers?: JobOfferRecord[] });
    return {
      applications: body.applications ?? [],
      offers: body.offers ?? [],
    };
  },

  async transitionStage(params: {
    applicationId: string;
    targetStage: StageKey;
    expectedVersion: number;
    note?: string;
    queueAtsUpdate?: boolean;
  }): Promise<PipelineApplication> {
    const { data } = await api.patch<{ data?: PipelineApplication } | PipelineApplication>(
      `/api/applications/${encodeURIComponent(params.applicationId)}/stage`,
      {
        targetStage: params.targetStage,
        expectedVersion: params.expectedVersion,
        note: params.note,
        queueAtsUpdate: params.queueAtsUpdate,
      }
    );
    return 'data' in data && data.data ? data.data : (data as PipelineApplication);
  },

  async rejectApplication(params: {
    applicationId: string;
    expectedVersion: number;
    reasonCode: RejectionReasonCode;
    note?: string;
    delayedDispatch?: boolean;
    releaseSkillGap?: boolean;
  }): Promise<PipelineApplication> {
    const { data } = await api.post<{ data?: PipelineApplication } | PipelineApplication>(
      `/api/applications/${encodeURIComponent(params.applicationId)}/reject`,
      {
        expectedVersion: params.expectedVersion,
        reasonCode: params.reasonCode,
        note: params.note,
        delayedDispatch: params.delayedDispatch,
        releaseSkillGap: params.releaseSkillGap,
      }
    );
    return 'data' in data && data.data ? data.data : (data as PipelineApplication);
  },

  async bulkAction(params: {
    applicationIds: string[];
    action: 'ADVANCE' | 'REJECT' | 'ASSIGN_TAG' | 'SEND_EMAIL';
    targetStage?: StageKey;
    reasonCode?: RejectionReasonCode;
    note?: string;
    tag?: string;
    delayedDispatch?: boolean;
    releaseSkillGap?: boolean;
  }): Promise<void> {
    await api.post('/api/pipeline/bulk-action', params);
  },

  async reopenApplication(params: {
    applicationId: string;
    restoreStage: StageKey;
    justification: string;
  }): Promise<PipelineApplication> {
    const { data } = await api.post<{ data?: PipelineApplication } | PipelineApplication>(
      `/api/applications/${encodeURIComponent(params.applicationId)}/reopen`,
      {
        restoreStage: params.restoreStage,
        justification: params.justification,
      }
    );
    return 'data' in data && data.data ? data.data : (data as PipelineApplication);
  },

  async createOffer(params: {
    applicationId: string;
    roleGrade: string;
    acceptanceDeadline: string;
    proposedStart: string;
    compensationBand: string;
    notes: string;
  }): Promise<JobOfferRecord> {
    const { data } = await api.post<{ data?: JobOfferRecord } | JobOfferRecord>(
      `/api/applications/${encodeURIComponent(params.applicationId)}/offers`,
      params
    );
    return 'data' in data && data.data ? data.data : (data as JobOfferRecord);
  },

  async hireApplication(params: {
    applicationId: string;
    offerId?: string;
  }): Promise<void> {
    await api.post(
      `/api/applications/${encodeURIComponent(params.applicationId)}/hire`,
      { offerId: params.offerId }
    );
  },

  async closeJobFilled(jobId: string): Promise<void> {
    await api.post(`/api/jobs/${encodeURIComponent(jobId)}/close`, {
      reason: 'FILLED',
    });
  },

  async saveHumanOverride(params: {
    applicationId: string;
    adjustedRating: string;
    reasonCode: string;
    justification: string;
  }): Promise<void> {
    await api.post(
      `/api/evaluations/${encodeURIComponent(params.applicationId)}/override`,
      params
    );
  },

  async addInternalNote(params: {
    applicationId: string;
    text: string;
  }): Promise<void> {
    await api.post(
      `/api/applications/${encodeURIComponent(params.applicationId)}/internal-notes`,
      { noteText: params.text }
    );
  },
};
