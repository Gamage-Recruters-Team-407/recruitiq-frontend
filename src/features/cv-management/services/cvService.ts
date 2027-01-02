import axios from "axios";
import { getStoredAccessToken } from "@/features/auth/utils/session";
import type { ApiResponse, CvDocument, CvListResult, CvStatus, UploadCvInput } from "../types/cv";
import type { CvHistory, CvSnapshotDetail } from "../types/cvHistory";
import type { CvReview, SaveReviewInput, SkillOption } from "../types/cvReview";
import { CvApiError, toCvApiError } from "../utils/cvErrors";
import { mockCvService } from "./mockCvService";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Set NEXT_PUBLIC_CV_MOCK=true in .env.local to work without the backend.
const USE_MOCK = process.env.NEXT_PUBLIC_CV_MOCK === "true";

const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true });

// Adds the login token to every request
api.interceptors.request.use((config) => {
  const token = getStoredAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

async function call<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    throw toCvApiError(err);
  }
}

const realCvService = {
  // GET /api/cv -> the logged-in candidate's CV versions
  listMyCvs: () => call(async () => (await api.get<ApiResponse<CvListResult>>("/cv")).data.data),

  // POST /api/cv/upload  (multipart: file, versionName, isPrimary)
  uploadCv: (input: UploadCvInput, onProgress?: (percent: number) => void) =>
    call(async () => {
      const form = new FormData();
      form.append("file", input.file);
      form.append("versionName", input.versionName.trim());
      form.append("isPrimary", String(input.isPrimary));
      const res = await api.post<ApiResponse<CvDocument>>("/cv/upload", form, {
        onUploadProgress: (e) => {
          if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
        },
      });
      return res.data.data;
    }),

  // GET /api/cv/:id/status
  getCvStatus: (id: string) => call(async () => (await api.get<ApiResponse<CvStatus>>(`/cv/${id}/status`)).data.data),

  // GET /api/cv/:id/review -> CV + AI-extracted data + any saved draft
  getCvReview: (id: string) => call(async () => (await api.get<ApiResponse<CvReview>>(`/cv/${id}/review`)).data.data),

  // PATCH /api/cv/:id/parsed-data -> save corrections as a draft
  saveDraft: (id: string, input: SaveReviewInput) =>
    call(async () => (await api.patch<ApiResponse<CvReview>>(`/cv/${id}/parsed-data`, input)).data.data),

  // POST /api/cv/:id/verify -> save and mark the CV as Verified
  verifyCv: (id: string, input: SaveReviewInput) =>
    call(async () => (await api.post<ApiResponse<CvReview>>(`/cv/${id}/verify`, input)).data.data),

  // GET /api/cv/:id/preview -> the private file, sent with the login token
  getCvFile: (id: string) => call(async () => (await api.get<Blob>(`/cv/${id}/preview`, { responseType: "blob" })).data),

  // ---- My CVs page ----
  // PATCH /api/cv/:id  { versionName }
  renameCv: (id: string, versionName: string) =>
    call(async () => (await api.patch<ApiResponse<CvDocument>>(`/cv/${id}`, { versionName })).data.data),

  // POST /api/cv/:id/primary
  setPrimary: (id: string) => call(async () => (await api.post<ApiResponse<CvDocument>>(`/cv/${id}/primary`)).data.data),

  // POST /api/cv/:id/archive
  archiveCv: (id: string) => call(async () => (await api.post<ApiResponse<CvDocument>>(`/cv/${id}/archive`)).data.data),

  // POST /api/cv/:id/restore
  restoreCv: (id: string) => call(async () => (await api.post<ApiResponse<CvDocument>>(`/cv/${id}/restore`)).data.data),

  // DELETE /api/cv/:id  (refused with CV_IN_USE while an application uses it)
  deleteCv: (id: string) => call(async () => void (await api.delete(`/cv/${id}`))),

  // GET /api/cv/:id/download
  downloadCv: (id: string) => call(async () => (await api.get<Blob>(`/cv/${id}/download`, { responseType: "blob" })).data),

  // GET /api/cv/:id/versions -> timeline + locked copies sent with applications
  getCvHistory: (id: string) => call(async () => (await api.get<ApiResponse<CvHistory>>(`/cv/${id}/versions`)).data.data),

  // GET /api/cv/snapshots/:id -> one locked copy (read-only)
  getSnapshot: (snapshotId: string) =>
    call(async () => (await api.get<ApiResponse<CvSnapshotDetail>>(`/cv/snapshots/${snapshotId}`)).data.data),

  // GET /api/cv/snapshots/:id/preview -> the file exactly as it was sent
  getSnapshotFile: (snapshotId: string) =>
    call(async () => (await api.get<Blob>(`/cv/snapshots/${snapshotId}/preview`, { responseType: "blob" })).data),

  // GET /api/skills/search?q= -> Skill Taxonomy autocomplete (owned by DEV-10, confirm the path with them)
  searchSkills: (query: string): Promise<SkillOption[]> =>
    call(async () => (await api.get<ApiResponse<SkillOption[]>>("/skills/search", { params: { q: query } })).data.data),
};

export const cvService = USE_MOCK ? mockCvService : realCvService;
export { CvApiError };