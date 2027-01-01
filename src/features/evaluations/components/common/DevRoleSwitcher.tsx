"use client";

import { LogOut, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui";
import { useMockSession } from "../../hooks/mock-session";
import { getEvaluationApiMode } from "../../services/config";
import { formatRoleDisplayLabel } from "../../utils";

/**
 * Displays the active authenticated session & API mode indicator when running against
 * the DEV-16 mock dataset. Never allows client-side role spoofing for authenticated users,
 * and stays hidden in live mode.
 */
export function DevRoleSwitcher() {
  const { user, isAuthenticated, isLoggingOut, logout } = useMockSession();
  const mode = getEvaluationApiMode();

  if (mode === "live" || !isAuthenticated) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Authenticated evaluation session status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <Badge variant="success">
          <ShieldCheck className="mr-1 inline h-3 w-3" aria-hidden="true" />
          AUTH ACTIVE
        </Badge>
        <Badge variant="information">EVAL DATA · {mode.toUpperCase()}</Badge>
        <span className="text-slate-600">
          Signed in as <strong className="text-slate-900">{user.name}</strong>
          {user.email ? ` (${user.email})` : ""} ·{" "}
          <strong className="text-slate-900">
            {formatRoleDisplayLabel(user.role)}
          </strong>
        </span>
      </div>
      <button
        type="button"
        disabled={isLoggingOut}
        onClick={logout}
        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
      >
        <LogOut className="h-3 w-3" aria-hidden="true" />
        Switch Account
      </button>
    </div>
  );
}
