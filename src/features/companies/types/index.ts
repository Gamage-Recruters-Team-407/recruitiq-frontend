// DEV-05 | companies | frontend types
export const VERIFICATION_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const ACCOUNT_STATUSES = [
  "ACTIVE",
  "SUSPENDED",
  "DEACTIVATED",
] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const COMPANY_SIZES = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1000+",
] as const;
export type CompanySize = (typeof COMPANY_SIZES)[number];

export interface CompanyLocation {
  address?: string;
  city?: string;
  country?: string;
}

export interface CompanySocialLinks {
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  github?: string;
}

export interface RegisterCompanyPayload {
  legalName: string;
  displayName?: string;
  registrationNumber: string;
  businessEmail: string;
  domain?: string;
  industry: string;
  companySize: CompanySize;
  website?: string;
  tagline?: string;
  description?: string;
  location?: CompanyLocation;
}

export interface UpdateCompanyProfilePayload {
  displayName?: string;
  tagline?: string;
  description?: string;
  industry?: string;
  companySize?: CompanySize;
  website?: string;
  location?: CompanyLocation;
  brandColor?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  socialLinks?: CompanySocialLinks;
  onboardingCompleted?: boolean;
  isPublic?: boolean;
}

export interface CompanyProfileData {
  displayName: string;
  tagline: string;
  description: string;
  industry: string;
  companySize: CompanySize;
  website: string;
  location: CompanyLocation;
  logoUrl: string | null;
  bannerUrl: string | null;
  brandColor: string | null;
  socialLinks: CompanySocialLinks;
  onboardingCompleted: boolean;
  isPublic: boolean;
}

export interface CompanyDetails {
  id: string;
  legalName: string;
  registrationNumber: string;
  businessEmail: string;
  domain: string | null;
  verificationStatus: VerificationStatus;
  rejectionReason: string | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  accountStatus: AccountStatus;
  statusReason: string | null;
  ownerUserId: string;
  profile: CompanyProfileData;
  createdAt: string;
  updatedAt: string;
}

export interface PublicCompanyProfile {
  id: string;
  displayName: string;
  tagline: string;
  description: string;
  industry: string;
  companySize: CompanySize;
  website: string;
  location: CompanyLocation;
  logoUrl: string | null;
  bannerUrl: string | null;
  brandColor: string | null;
  socialLinks: CompanySocialLinks;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiValidationIssue {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message?: string;
  errors?: ApiValidationIssue[];
}
