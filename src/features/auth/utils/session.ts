import { AuthSessionData, AuthUser, UserRole } from "../types";

const TOKEN_KEY = "recruitiq_access_token";
const USER_KEY = "recruitiq_user";

export function saveAuthSession(session: AuthSessionData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, session.accessToken);
  window.localStorage.setItem(USER_KEY, JSON.stringify(session.user));
}

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function getDashboardRouteForRole(role: UserRole): string {
  switch (role) {
    case "JOB_SEEKER":
      return "/candidate/dashboard";
    case "ADMIN":
      return "/company-admin/dashboard";
    case "HR_MANAGER":
      return "/recruiter/dashboard";
    case "HIRING_MANAGER":
      return "/hiring-manager/dashboard";
    case "INTERVIEWER":
      return "/interviewer/dashboard";
    case "SUPER_ADMIN":
      return "/super-admin/dashboard";
    default:
      return "/candidate/dashboard";
  }
}
