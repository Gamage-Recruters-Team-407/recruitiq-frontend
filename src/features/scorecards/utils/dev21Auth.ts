// src/features/scorecards/utils/dev21Auth.ts
// Auto-detects DEV-04 JWT tokens in browser storage; falls back to mock headers in dev.

export const DEV21_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export interface MockUser {
  id: string;
  role: string;
  name: string;
}

export const DEMO_USERS: MockUser[] = [
  { id: "panelist-1", role: "INTERVIEWER", name: "Kasun Perera" },
  { id: "panelist-2", role: "INTERVIEWER", name: "Dilani Fernando" },
  { id: "recruiter-1", role: "RECRUITER", name: "HR Recruiter" },
];

const COMMON_TOKEN_KEYS = [
  "recruitiq_access_token",
  "accessToken",
  "access_token",
  "token",
  "authToken",
  "jwt",
  "recruitiq_token",
];

export function detectLiveJwtToken(): string | null {
  if (typeof window === "undefined") return null;

  for (const key of COMMON_TOKEN_KEYS) {
    const val = window.localStorage.getItem(key) || window.sessionStorage.getItem(key);
    if (val && val.length > 20) return val.replace(/^Bearer\s+/i, "");
  }

  for (const storeKey of ["auth", "user", "recruitiq_auth"]) {
    const raw = window.localStorage.getItem(storeKey);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const token = parsed?.accessToken || parsed?.token || parsed?.state?.accessToken;
      if (typeof token === "string" && token.length > 20) return token;
    } catch {
      // ignore invalid JSON
    }
  }
  return null;
}

export function buildDev21Headers(mockUser: MockUser): Record<string, string> {
  const liveToken = detectLiveJwtToken();
  if (liveToken) {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${liveToken}`,
    };
  }
  return {
    "Content-Type": "application/json",
    "x-mock-user-id": mockUser.id,
    "x-mock-user-role": mockUser.role,
    "x-mock-user-name": mockUser.name,
  };
}