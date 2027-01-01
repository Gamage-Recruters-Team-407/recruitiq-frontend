// DEV-05 | administration | frontend types
import type {
  AccountStatus,
  ApiErrorResponse,
  ApiSuccessResponse,
  CompanyDetails,
  VerificationStatus,
} from "@/features/companies/types";

export const USER_ACCOUNT_STATUSES = [
  "ACTIVE",
  "SUSPENDED",
  "DEACTIVATED",
] as const;
export type UserAccountStatus = (typeof USER_ACCOUNT_STATUSES)[number];

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface ListCompaniesParams {
  q?: string;
  verificationStatus?: VerificationStatus;
  accountStatus?: AccountStatus;
  page?: number;
  limit?: number;
}

export interface VerifyCompanyPayload {
  verificationStatus: "APPROVED" | "REJECTED";
  rejectionReason?: string;
}

export interface UpdateCompanyStatusPayload {
  accountStatus: AccountStatus;
  statusReason?: string;
}

export interface AdminUserSummary {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  tenantId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ListUsersParams {
  q?: string;
  role?: string;
  status?: UserAccountStatus;
  page?: number;
  limit?: number;
}

export interface UpdateUserStatusPayload {
  status: UserAccountStatus;
  reason?: string;
}

export interface PlatformConfigData {
  id: string;
  maxJobPostsPerCompany: number;
  maxCvFileSizeMB: number;
  maxBulkCvUploadCount: number;
  allowedCvFileTypes: string[];
  requireCompanyVerification: boolean;
  maintenanceMode: boolean;
  updatedBy: string | null;
  updatedAt: string;
}

export interface UpdatePlatformConfigPayload {
  maxJobPostsPerCompany?: number;
  maxCvFileSizeMB?: number;
  maxBulkCvUploadCount?: number;
  allowedCvFileTypes?: string[];
  requireCompanyVerification?: boolean;
  maintenanceMode?: boolean;
}

export type AdminCompanyListResponse = PaginatedResult<CompanyDetails>;
export type AdminUserListResponse = PaginatedResult<AdminUserSummary>;
export type { ApiErrorResponse, ApiSuccessResponse, CompanyDetails };
