"use client";

import { Badge } from "@/components/ui";
import { useMockSession } from "../../hooks/mock-session";
import { getEvaluationApiMode } from "../../services/config";
import type { UserRole } from "../../types";

/**
 * Dev-only role switcher for testing SRS §12.6 RBAC UI states against mock data
 * before DEV-04 authentication is wired in.
 */
export function DevRoleSwitcher() {
  const { user, setRole, personas } = useMockSession();
  const mode = getEvaluationApiMode();

  if (mode !== "mock" && process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Development role switcher"
      className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
    >
      <Badge variant="information">DEV MOCK · {mode.toUpperCase()}</Badge>
      <label htmlFor="dev-role-select" className="font-medium text-slate-600">
        Active role:
      </label>
      <select
        id="dev-role-select"
        value={user.role}
        onChange={(e) => setRole(e.target.value as UserRole)}
        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
      >
        {personas.map((persona) => (
          <option key={persona.role} value={persona.role}>
            {persona.label}
          </option>
        ))}
      </select>
      <span className="text-slate-500">
        Signed in as <strong className="text-slate-800">{user.name}</strong>
      </span>
    </div>
  );
}
