// DEV-05 | companies | frontend API service
import axios, { AxiosError } from "axios";
import {
  getStoredAccessToken,
  getStoredUser,
} from "@/features/auth/utils/session";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  CompanyDetails,
  PublicCompanyProfile,
  RegisterCompanyPayload,
  UpdateCompanyProfilePayload,
} from "../types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:5000/api";

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

const ACTIVE_COMPANY_ID_KEY = "recruitiq_dev05_company_id";

export function saveActiveCompanyId(companyId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACTIVE_COMPANY_ID_KEY, companyId);
}

export function getActiveCompanyId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACTIVE_COMPANY_ID_KEY);
}

/**
 * Resolves a backend-relative asset URL (e.g. /uploads/branding/...) into a displayable URL.
 */
export function resolveBrandingAssetUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${BACKEND_ORIGIN}${url.startsWith("/") ? url : `/${url}`}`;
}

/**
 * Builds auth headers:
 * - Uses DEV-04's real JWT Bearer token when logged in.
 * - Falls back to DEV-05 local dev headers (CA) during development when no JWT is stored.
 */
function buildCompanyAuthHeaders(tenantId?: string | null): Record<string, string> {
  const token = getStoredAccessToken();
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }

  const storedUser = getStoredUser();
  const activeTenantId = tenantId ?? getActiveCompanyId();
  const headers: Record<string, string> = {
    "x-dev-user-id": storedUser?.id || "dev05-company-admin-local",
    "x-dev-user-role": "COMPANY_ADMIN",
  };

  if (activeTenantId) {
    headers["x-dev-tenant-id"] = activeTenantId;
  }

  return headers;
}

const companiesClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export function extractCompanyApiError(err: unknown): {
  message: string;
  fieldErrors: Record<string, string>;
} {
  const fieldErrors: Record<string, string> = {};

  if (err instanceof AxiosError) {
    const data = err.response?.data as ApiErrorResponse | undefined;
    if (data?.errors && Array.isArray(data.errors)) {
      for (const issue of data.errors) {
        if (issue.field && issue.message) {
          fieldErrors[issue.field] = issue.message;
        }
      }
    }
    if (data?.message) {
      return { message: data.message, fieldErrors };
    }
    if (!err.response) {
      return {
        message:
          "Cannot reach RecruitIQ backend server. Please make sure recruitiq-backend is running on port 5000.",
        fieldErrors,
      };
    }
  }

  if (err instanceof Error) {
    return { message: err.message, fieldErrors };
  }

  return {
    message: "Something went wrong. Please try again.",
    fieldErrors,
  };
}

export const companiesApi = {
  async registerCompany(payload: RegisterCompanyPayload): Promise<CompanyDetails> {
    const response = await companiesClient.post<ApiSuccessResponse<CompanyDetails>>(
      "/companies",
      payload,
      { headers: buildCompanyAuthHeaders(null) }
    );
    const created = response.data.data;
    saveActiveCompanyId(created.id);
    return created;
  },

  async getCompanyById(companyId: string): Promise<CompanyDetails> {
    const response = await companiesClient.get<ApiSuccessResponse<CompanyDetails>>(
      `/companies/${companyId}`,
      { headers: buildCompanyAuthHeaders(companyId) }
    );
    return response.data.data;
  },

  async updateCompanyProfile(
    companyId: string,
    payload: UpdateCompanyProfilePayload
  ): Promise<CompanyDetails> {
    const response = await companiesClient.patch<ApiSuccessResponse<CompanyDetails>>(
      `/companies/${companyId}`,
      payload,
      { headers: buildCompanyAuthHeaders(companyId) }
    );
    return response.data.data;
  },

  async uploadBrandingAsset(
    companyId: string,
    assetType: "logo" | "banner",
    file: File
  ): Promise<CompanyDetails> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await companiesClient.post<ApiSuccessResponse<CompanyDetails>>(
      `/companies/${companyId}/${assetType}`,
      formData,
      {
        headers: {
          ...buildCompanyAuthHeaders(companyId),
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data.data;
  },

  async getPublicCompanyById(companyId: string): Promise<PublicCompanyProfile> {
    const response = await companiesClient.get<
      ApiSuccessResponse<PublicCompanyProfile>
    >(`/public/companies/${companyId}`);
    return response.data.data;
  },
};
