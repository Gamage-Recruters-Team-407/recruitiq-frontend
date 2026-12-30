"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { authService } from "../../auth/services/authService";
import type { AuthUser, UserRole as AuthUserRole } from "../../auth/types";
import {
  clearEvaluationAuthSession,
  getEvaluationAuthSnapshot,
  getServerEvaluationAuthSnapshot,
  persistEvaluationAuthSession,
  refreshEvaluationAuthSession,
  subscribeEvaluationAuth,
} from "../utils/auth-bridge";
import type { EvaluationCapabilities, UserRole } from "../types";
import type { RequestActor } from "../services/mock-store";
import { getDefaultTenantId } from "../services/config";
import {
  getRoleCapabilities,
  mapAuthRoleToEvaluationRole,
  type RoleCapabilityOptions,
} from "../utils/capabilities";

export interface MockUserPersona extends RequestActor {
  label: string;
  email?: string;
  avatarUrl?: string;
  authRole?: AuthUserRole;
}

export const MOCK_USER_PERSONAS: Record<UserRole, MockUserPersona> = {
  RECRUITER: {
    userId: "usr-rec-01",
    name: "Dewshan Perera",
    email: "recruiter@recruitiq.dev",
    role: "RECRUITER",
    authRole: "HR_MANAGER",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-recruiter",
    label: "HR Manager / Recruiter (Tenant scope)",
  },
  HIRING_MANAGER: {
    userId: "usr-hm-01",
    name: "Kasun Silva",
    email: "hm@recruitiq.dev",
    role: "HIRING_MANAGER",
    authRole: "HIRING_MANAGER",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-hiring-manager",
    assignedApplicationIds: ["app-c1042", "app-unmasked-01", "app-lowconf-01"],
    label: "Hiring Manager (Assigned apps)",
  },
  INTERVIEWER: {
    userId: "usr-int-01",
    name: "Tharushi Jayawardena",
    email: "interviewer@recruitiq.dev",
    role: "INTERVIEWER",
    authRole: "INTERVIEWER",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-interviewer",
    assignedApplicationIds: ["app-c1042"],
    label: "Interviewer (Assigned read-only)",
  },
  COMPANY_ADMIN: {
    userId: "usr-ca-01",
    name: "Rohan Wijesekera",
    email: "admin@recruitiq.dev",
    role: "COMPANY_ADMIN",
    authRole: "ADMIN",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-company-admin",
    label: "Company Admin (Tenant scope)",
  },
  SUPER_ADMIN: {
    userId: "usr-sa-01",
    name: "Platform Auditor",
    email: "superadmin@recruitiq.dev",
    role: "SUPER_ADMIN",
    authRole: "SUPER_ADMIN",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-super-admin",
    label: "Super Admin (Audit only)",
  },
  CANDIDATE: {
    userId: "usr-cand-01",
    name: "Candidate User",
    email: "candidate@recruitiq.dev",
    role: "CANDIDATE",
    authRole: "JOB_SEEKER",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-candidate",
    label: "Job Seeker (No access)",
  },
};

const STORAGE_KEY = "recruitiq:dev-mock-role";
const ROLE_EVENT = "recruitiq:dev-mock-role-change";
const emptySubscribe = () => () => {};

function subscribeRoleStore(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener(ROLE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(ROLE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function readStoredRole(fallback: UserRole): UserRole {
  if (typeof window === "undefined") return fallback;
  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY) as UserRole | null;
    if (saved && saved in MOCK_USER_PERSONAS) {
      return saved;
    }
  } catch {
    // Ignore storage restrictions
  }
  return fallback;
}

function extractTenantFromJwt(token: string | null): string | null {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = JSON.parse(atob(padded)) as Record<string, unknown>;
    const claim = json.tenantId ?? json.tenant_id ?? json.companyId;
    return typeof claim === "string" && claim.trim().length > 0
      ? claim.trim()
      : null;
  } catch {
    return null;
  }
}

function buildActorFromAuthUser(
  authUser: AuthUser,
  token: string,
): MockUserPersona {
  const mappedRole = mapAuthRoleToEvaluationRole(authUser.role) ?? "CANDIDATE";
  const tenantId = extractTenantFromJwt(token) ?? getDefaultTenantId();
  const baseMock = MOCK_USER_PERSONAS[mappedRole];

  return {
    userId: authUser.id,
    name: authUser.name,
    email: authUser.email,
    avatarUrl: authUser.avatarUrl,
    role: mappedRole,
    authRole: authUser.role,
    tenantId,
    token,
    // Keep sample assigned mock applications for HM/Interviewer when viewing mock dataset
    assignedApplicationIds: baseMock.assignedApplicationIds,
    label: `${authUser.name} (${authUser.role})`,
  };
}

export interface MockSessionContextValue {
  user: MockUserPersona;
  authUser: AuthUser | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoggingOut: boolean;
  setRole: (role: UserRole) => void;
  logout: () => Promise<void>;
  personas: MockUserPersona[];
}

const MockSessionContext = createContext<MockSessionContextValue>({
  user: MOCK_USER_PERSONAS.RECRUITER,
  authUser: null,
  isAuthenticated: false,
  isHydrated: false,
  isLoggingOut: false,
  setRole: () => {},
  logout: async () => {},
  personas: Object.values(MOCK_USER_PERSONAS),
});

export function MockSessionProvider({
  children,
  initialRole = "RECRUITER",
}: {
  children: ReactNode;
  initialRole?: UserRole;
}) {
  const router = useRouter();
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const authSnapshot = useSyncExternalStore(
    subscribeEvaluationAuth,
    getEvaluationAuthSnapshot,
    getServerEvaluationAuthSnapshot,
  );

  const fallbackMockRole = useSyncExternalStore(
    subscribeRoleStore,
    () => readStoredRole(initialRole),
    () => initialRole,
  );

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Verify the stored DEV-04 access token against /api/auth/me and silently refresh on 401.
  useEffect(() => {
    const token = authSnapshot.token;
    if (!token) return;

    let cancelled = false;

    authService
      .getMe()
      .then((freshUser) => {
        if (cancelled) return;
        const current = getEvaluationAuthSnapshot();
        if (
          current.token &&
          (!current.user ||
            current.user.id !== freshUser.id ||
            current.user.role !== freshUser.role ||
            current.user.name !== freshUser.name ||
            current.user.email !== freshUser.email)
        ) {
          persistEvaluationAuthSession({
            user: freshUser,
            accessToken: current.token,
          });
        }
      })
      .catch(async (err: unknown) => {
        if (cancelled) return;
        const status =
          err instanceof AxiosError ? err.response?.status : undefined;
        if (status === 401) {
          const refreshed = await refreshEvaluationAuthSession();
          if (!cancelled && !refreshed) {
            clearEvaluationAuthSession();
          }
        }
        // Network errors (e.g. backend offline during mock UI preview) preserve stored session
      });

    return () => {
      cancelled = true;
    };
  }, [authSnapshot.token]);

  const setRole = useCallback((nextRole: UserRole) => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, nextRole);
    } catch {
      // Ignore storage restrictions
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(ROLE_EVENT));
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await authService.logout();
    } catch {
      // Clear local session even if backend token already expired or server is offline
    } finally {
      clearEvaluationAuthSession();
      setIsLoggingOut(false);
      router.push("/login");
    }
  }, [router]);

  const isAuthenticated = Boolean(authSnapshot.user && authSnapshot.token);

  const user = useMemo<MockUserPersona>(() => {
    if (authSnapshot.user && authSnapshot.token) {
      return buildActorFromAuthUser(authSnapshot.user, authSnapshot.token);
    }
    return MOCK_USER_PERSONAS[fallbackMockRole];
  }, [authSnapshot.user, authSnapshot.token, fallbackMockRole]);

  const value = useMemo<MockSessionContextValue>(
    () => ({
      user,
      authUser: authSnapshot.user,
      isAuthenticated,
      isHydrated,
      isLoggingOut,
      setRole,
      logout,
      personas: Object.values(MOCK_USER_PERSONAS),
    }),
    [
      user,
      authSnapshot.user,
      isAuthenticated,
      isHydrated,
      isLoggingOut,
      setRole,
      logout,
    ],
  );

  return (
    <MockSessionContext.Provider value={value}>
      {children}
    </MockSessionContext.Provider>
  );
}

export const EvaluationSessionProvider = MockSessionProvider;

export function useMockSession(): MockSessionContextValue {
  return useContext(MockSessionContext);
}

export const useEvaluationSession = useMockSession;

export function useRoleCapabilities(
  options?: RoleCapabilityOptions & {
    serverCapabilities?: EvaluationCapabilities;
  },
): EvaluationCapabilities {
  const { user } = useMockSession();

  return useMemo(() => {
    if (options?.serverCapabilities) {
      return options.serverCapabilities;
    }
    return getRoleCapabilities(user.role, {
      isAssigned: options?.isAssigned,
      isLocked: options?.isLocked,
    });
  }, [
    user.role,
    options?.isAssigned,
    options?.isLocked,
    options?.serverCapabilities,
  ]);
}
