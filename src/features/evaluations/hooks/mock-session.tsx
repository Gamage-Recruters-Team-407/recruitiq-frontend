"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { EvaluationCapabilities, UserRole } from "../types";
import type { RequestActor } from "../services/mock-store";
import {
  getRoleCapabilities,
  type RoleCapabilityOptions,
} from "../utils/capabilities";

export interface MockUserPersona extends RequestActor {
  label: string;
}

export const MOCK_USER_PERSONAS: Record<UserRole, MockUserPersona> = {
  RECRUITER: {
    userId: "usr-rec-01",
    name: "Dewshan Perera",
    role: "RECRUITER",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-recruiter",
    label: "Recruiter (Tenant scope)",
  },
  HIRING_MANAGER: {
    userId: "usr-hm-01",
    name: "Kasun Silva",
    role: "HIRING_MANAGER",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-hiring-manager",
    assignedApplicationIds: ["app-c1042", "app-unmasked-01", "app-lowconf-01"],
    label: "Hiring Manager (Assigned apps)",
  },
  INTERVIEWER: {
    userId: "usr-int-01",
    name: "Tharushi Jayawardena",
    role: "INTERVIEWER",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-interviewer",
    assignedApplicationIds: ["app-c1042"],
    label: "Interviewer (Assigned read-only)",
  },
  COMPANY_ADMIN: {
    userId: "usr-ca-01",
    name: "Rohan Wijesekera",
    role: "COMPANY_ADMIN",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-company-admin",
    label: "Company Admin (Tenant scope)",
  },
  SUPER_ADMIN: {
    userId: "usr-sa-01",
    name: "Platform Auditor",
    role: "SUPER_ADMIN",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-super-admin",
    label: "Super Admin (Audit only)",
  },
  CANDIDATE: {
    userId: "usr-cand-01",
    name: "Candidate User",
    role: "CANDIDATE",
    tenantId: "tenant-acme-001",
    token: "mock-jwt-candidate",
    label: "Candidate (No access)",
  },
};

const STORAGE_KEY = "recruitiq:dev-mock-role";
const ROLE_EVENT = "recruitiq:dev-mock-role-change";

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

interface MockSessionContextValue {
  user: MockUserPersona;
  setRole: (role: UserRole) => void;
  personas: MockUserPersona[];
}

const MockSessionContext = createContext<MockSessionContextValue>({
  user: MOCK_USER_PERSONAS.RECRUITER,
  setRole: () => {},
  personas: Object.values(MOCK_USER_PERSONAS),
});

export function MockSessionProvider({
  children,
  initialRole = "RECRUITER",
}: {
  children: ReactNode;
  initialRole?: UserRole;
}) {
  const role = useSyncExternalStore(
    subscribeRoleStore,
    () => readStoredRole(initialRole),
    () => initialRole,
  );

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

  const value = useMemo<MockSessionContextValue>(
    () => ({
      user: MOCK_USER_PERSONAS[role],
      setRole,
      personas: Object.values(MOCK_USER_PERSONAS),
    }),
    [role, setRole],
  );

  return (
    <MockSessionContext.Provider value={value}>
      {children}
    </MockSessionContext.Provider>
  );
}

export function useMockSession(): MockSessionContextValue {
  return useContext(MockSessionContext);
}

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
