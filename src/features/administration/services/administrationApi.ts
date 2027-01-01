// DEV-05 | administration | frontend API service (100% live Express APIs)
import axios, { AxiosError } from "axios";
import {
  getStoredAccessToken,
  getStoredUser,
} from "@/features/auth/utils/session";
import type {
  AdminCompanyListResponse,
  AdminUserListResponse,
  AdminUserSummary,
  ApiErrorResponse,
  ApiSuccessResponse,
  CompanyDetails,
  ListCompaniesParams,
  ListUsersParams,
  PlatformConfigData,
  UpdateCompanyStatusPayload,
  UpdatePlatformConfigPayload,
  UpdateUserStatusPayload,
  VerifyCompanyPayload,
} from "../types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:5000/api";

const adminClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Builds Super Admin auth headers:
 * - Uses DEV-04's real JWT Bearer token when logged in (e.g. example6@gmail.com).
 * - Falls back to DEV-05 local dev headers (SUPER_ADMIN) during local development when no JWT is stored.
 */
function buildSuperAdminHeaders(): Record<string, string> {
  const token = getStoredAccessToken();
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }

  const storedUser = getStoredUser();
  return {
    "x-dev-user-id": storedUser?.id || "dev05-super-admin-local",
    "x-dev-user-role": "SUPER_ADMIN",
  };
}

export function extractAdminApiError(err: unknown): {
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
          "Cannot reach RecruitIQ backend server. Make sure recruitiq-backend is running on port 5000.",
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

export const administrationApi = {
  async listCompanies(
    params: ListCompaniesParams = {}
  ): Promise<AdminCompanyListResponse> {
    const response = await adminClient.get<
      ApiSuccessResponse<AdminCompanyListResponse>
    >("/admin/companies", {
      params,
      headers: buildSuperAdminHeaders(),
    });
    return response.data.data;
  },

  async getCompanyById(companyId: string): Promise<CompanyDetails> {
    const response = await adminClient.get<ApiSuccessResponse<CompanyDetails>>(
      `/companies/${companyId}`,
      { headers: buildSuperAdminHeaders() }
    );
    return response.data.data;
  },

  async verifyCompany(
    companyId: string,
    payload: VerifyCompanyPayload
  ): Promise<CompanyDetails> {
    const response = await adminClient.patch<ApiSuccessResponse<CompanyDetails>>(
      `/admin/companies/${companyId}/verification`,
      payload,
      { headers: buildSuperAdminHeaders() }
    );
    return response.data.data;
  },

  async updateCompanyStatus(
    companyId: string,
    payload: UpdateCompanyStatusPayload
  ): Promise<CompanyDetails> {
    const response = await adminClient.patch<ApiSuccessResponse<CompanyDetails>>(
      `/admin/companies/${companyId}/status`,
      payload,
      { headers: buildSuperAdminHeaders() }
    );
    return response.data.data;
  },

  async listUsers(params: ListUsersParams = {}): Promise<AdminUserListResponse> {
    const response = await adminClient.get<
      ApiSuccessResponse<AdminUserListResponse>
    >("/admin/users", {
      params,
      headers: buildSuperAdminHeaders(),
    });
    return response.data.data;
  },

  async updateUserStatus(
    userId: string,
    payload: UpdateUserStatusPayload
  ): Promise<AdminUserSummary> {
    const response = await adminClient.patch<
      ApiSuccessResponse<AdminUserSummary>
    >(`/admin/users/${userId}/status`, payload, {
      headers: buildSuperAdminHeaders(),
    });
    return response.data.data;
  },

  async getPlatformConfig(): Promise<PlatformConfigData> {
    const response = await adminClient.get<
      ApiSuccessResponse<PlatformConfigData>
    >("/admin/platform-config", {
      headers: buildSuperAdminHeaders(),
    });
    return response.data.data;
  },

  async updatePlatformConfig(
    payload: UpdatePlatformConfigPayload
  ): Promise<PlatformConfigData> {
    const response = await adminClient.patch<
      ApiSuccessResponse<PlatformConfigData>
    >("/admin/platform-config", payload, {
      headers: buildSuperAdminHeaders(),
    });
    return response.data.data;
  },
};
