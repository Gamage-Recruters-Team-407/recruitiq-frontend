export const USER_ROLES = [
  "JOB_SEEKER",
  "ADMIN",
  "HR_MANAGER",
  "HIRING_MANAGER",
  "INTERVIEWER",
  "SUPER_ADMIN",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  JOB_SEEKER: "Job Seeker",
  ADMIN: "Admin",
  HR_MANAGER: "HR Manager",
  HIRING_MANAGER: "Hiring Manager",
  INTERVIEWER: "Interviewer",
  SUPER_ADMIN: "Super Admin",
};

export const GENDERS = ["MALE", "FEMALE"] as const;
export type Gender = (typeof GENDERS)[number];

export type AuthProvider = "LOCAL" | "GOOGLE";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  gender?: Gender;
  birthday?: string;
  role: UserRole;
  authProvider: AuthProvider;
  avatarUrl?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  gender: Gender;
  birthday: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface GoogleAuthPayload {
  idToken?: string;
  accessToken?: string;
  email?: string;
  name?: string;
  googleId?: string;
  avatarUrl?: string;
}

export interface AuthSessionData {
  user: AuthUser;
  accessToken: string;
  isNewUser?: boolean;
}
