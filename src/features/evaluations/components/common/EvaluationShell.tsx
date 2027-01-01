"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  BarChart3,
  ClipboardCheck,
  EyeOff,
  History,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  ShieldAlert,
  Trophy,
  X,
} from "lucide-react";
import { Button } from "@/components/ui";
import { getDashboardRouteForRole } from "@/features/auth/utils/session";
import { useMockSession, useRoleCapabilities } from "../../hooks/mock-session";
import type { EvaluationCapabilities, UserRole } from "../../types";
import { formatRoleDisplayLabel, getNameInitials } from "../../utils";
import { DevRoleSwitcher } from "./DevRoleSwitcher";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  badge?: string;
  match: (pathname: string) => boolean;
}

const EVALUATION_NAV: NavItem[] = [
  {
    label: "Dashboard",
    href: "/recruiter/dashboard",
    icon: LayoutDashboard,
    match: (p) => p === "/recruiter/dashboard" || p === "/recruiter/rankings",
  },
  {
    label: "AI Leaderboard",
    href: "/recruiter/jobs/job-bi-analyst/rankings",
    icon: Trophy,
    match: (p) => p.includes("/jobs/") && p.endsWith("/rankings"),
  },
  {
    label: "Scorecards",
    href: "/recruiter/evaluations/eval-c1042",
    icon: ClipboardCheck,
    match: (p) =>
      p.startsWith("/recruiter/evaluations/") &&
      !p.endsWith("/history") &&
      !p.endsWith("/override") &&
      !p.endsWith("/blind-screening") &&
      !p.endsWith("/new"),
  },
  {
    label: "Blind Screening",
    href: "/recruiter/evaluations/blind-screening",
    icon: EyeOff,
    badge: "4",
    match: (p) => p === "/recruiter/evaluations/blind-screening",
  },
  {
    label: "Override & Review",
    href: "/recruiter/evaluations/eval-c1042/override",
    icon: PenLine,
    match: (p) => p.endsWith("/override"),
  },
];

const REPORTS_NAV: NavItem[] = [
  {
    label: "Evaluation History",
    href: "/recruiter/evaluations/history",
    icon: History,
    match: (p) => p.endsWith("/history"),
  },
  {
    label: "Decision Profile",
    href: "/recruiter/applications/app-c1042/decision-profile",
    icon: Layers,
    match: (p) => p.endsWith("/decision-profile"),
  },
  {
    label: "New Evaluation",
    href: "/recruiter/evaluations/new",
    icon: BarChart3,
    match: (p) => p === "/recruiter/evaluations/new",
  },
];

const SIDEBAR_STORAGE_KEY = "recruitiq:eval-sidebar-collapsed";
const SIDEBAR_EVENT = "recruitiq:eval-sidebar-toggle";

function subscribeSidebar(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SIDEBAR_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SIDEBAR_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readSidebarCollapsed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getDefaultAllowedRouteForRole(role: UserRole): {
  href: string;
  label: string;
} {
  switch (role) {
    case "INTERVIEWER":
      return {
        href: "/recruiter/evaluations/eval-c1042",
        label: "Open Assigned Scorecard",
      };
    case "SUPER_ADMIN":
      return {
        href: "/recruiter/evaluations/history",
        label: "Open Audit History",
      };
    case "CANDIDATE":
      return {
        href: "/candidate/dashboard",
        label: "Go to Job Seeker Dashboard",
      };
    default:
      return {
        href: "/recruiter/dashboard",
        label: "Go to Evaluation Dashboard",
      };
  }
}

function getRouteRestrictionReason(
  pathname: string,
  capabilities: EvaluationCapabilities,
): string | null {
  if (
    pathname === "/recruiter/dashboard" ||
    pathname === "/recruiter/rankings" ||
    (pathname.includes("/jobs/") && pathname.endsWith("/rankings")) ||
    pathname === "/recruiter/evaluations/blind-screening"
  ) {
    if (!capabilities.can_view_leaderboard) {
      return "Your role does not have access to job-wide AI rankings or blind screening queues under SRS §12.6.";
    }
  }
  if (pathname.endsWith("/override") && !capabilities.can_override) {
    return "Your role is not permitted to submit human overrides on candidate evaluations under SRS §12.6.";
  }
  if (pathname.endsWith("/history") && !capabilities.can_view_history) {
    return "Your role does not have permission to view evaluation audit history under SRS §12.6.";
  }
  if (
    pathname.endsWith("/decision-profile") &&
    !capabilities.can_view_decision_profile
  ) {
    return "Combined Decision Profile is restricted to HR Managers / Recruiters and assigned Hiring Managers under SRS §12.6.";
  }
  if (pathname === "/recruiter/evaluations/new" && !capabilities.can_rescore) {
    return "Triggering new evaluations or re-scoring is restricted to HR Managers / Recruiters under BR-008.";
  }
  return null;
}

/**
 * Shared dark-navy RecruitIQ workspace shell matching Figma frames 175:2, 430:466, 486:85, 367:216, 399:196, 260:268.
 * Enforces DEV-04 authentication (redirecting unauthenticated visits to /login) and SRS §12.6 role guards.
 */
export function EvaluationShell({
  title,
  subtitle,
  headerRight,
  children,
}: {
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authUser, isAuthenticated, isHydrated, isLoggingOut, logout } =
    useMockSession();
  const capabilities = useRoleCapabilities();
  const [mobileOpen, setMobileOpen] = useState(false);

  const homeHref = authUser
    ? getDashboardRouteForRole(authUser.role)
    : "/recruiter/dashboard";

  // Redirect unauthenticated users to DEV-04 /login
  useEffect(() => {
    if (!isHydrated || isAuthenticated) return;
    router.replace("/login");
  }, [isHydrated, isAuthenticated, router]);

  const visibleEvalNav = EVALUATION_NAV.filter((item) => {
    if (
      (item.href === "/recruiter/dashboard" ||
        item.href.endsWith("/rankings") ||
        item.href.endsWith("/blind-screening")) &&
      !capabilities.can_view_leaderboard
    ) {
      return false;
    }
    if (item.href.endsWith("/override") && !capabilities.can_override) {
      return false;
    }
    if (
      item.label === "Scorecards" &&
      !capabilities.can_view_scorecard
    ) {
      return false;
    }
    return true;
  });

  const visibleReportsNav = REPORTS_NAV.filter((item) => {
    if (item.href.endsWith("/history") && !capabilities.can_view_history) {
      return false;
    }
    if (
      item.href.endsWith("/decision-profile") &&
      !capabilities.can_view_decision_profile
    ) {
      return false;
    }
    if (item.href.endsWith("/new") && !capabilities.can_rescore) {
      return false;
    }
    return true;
  });

  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    readSidebarCollapsed,
    () => false,
  );

  const toggleCollapsed = useCallback(() => {
    const next = !readSidebarCollapsed();
    try {
      window.sessionStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage restrictions
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    }
  }, []);

  // Gate 1: Wait for client hydration or redirect to /login if unauthenticated
  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 text-[#0F172A]">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563EB]/10 text-[#2563EB]">
            <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-lg font-bold text-[#0F172A]">
            {isHydrated ? "Sign in required" : "Checking RecruitIQ session…"}
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            {isHydrated
              ? "Redirecting you to RecruitIQ Sign In so your role and permissions can be verified."
              : "Verifying your authenticated session before loading candidate evaluations."}
          </p>
          {isHydrated && (
            <div className="mt-5">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Continue to Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Gate 2: Block CANDIDATE (JOB_SEEKER) completely from all DEV-16 views (SRS §12.6)
  if (user.role === "CANDIDATE") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 text-[#0F172A]">
        <div className="w-full max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
            403 Forbidden · SRS §12.6
          </p>
          <h1 className="mt-1 text-xl font-bold text-[#0F172A]">
            Internal Hiring Access Only
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            Signed in as <strong>{user.name}</strong> (Job Seeker). AI Candidate
            Ranking &amp; Evaluation screens are strictly restricted to
            authorized hiring staff.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/candidate/dashboard"
              className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Return to Job Seeker Dashboard
            </Link>
            <Button
              variant="outline"
              loading={isLoggingOut}
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={logout}
            >
              Log out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const routeRestriction = getRouteRestrictionReason(pathname, capabilities);
  const fallbackRoute = getDefaultAllowedRouteForRole(user.role);

  const renderSidebar = (isCompact: boolean) => (
    <div className="flex h-full flex-col overflow-hidden bg-[#101D36] text-slate-300">
      {/* Brand Header */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/10 ${
          isCompact ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <Link
          href={homeHref}
          title="RecruitIQ Workspace Home"
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB]/20 ring-1 ring-[#14B8A6]/40">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="10.5"
                cy="10.5"
                r="6.5"
                stroke="#2563EB"
                strokeWidth="2.2"
              />
              <path
                d="M15.5 15.5L20.5 20.5"
                stroke="#14B8A6"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="10.5" cy="9" r="2" fill="#14B8A6" />
              <path
                d="M7.5 13.5C8.3 12.2 9.3 11.7 10.5 11.7C11.7 11.7 12.7 12.2 13.5 13.5"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          {!isCompact && (
            <span className="text-lg font-bold tracking-tight text-white">
              Recruit<span className="text-[#14B8A6]">IQ</span>
            </span>
          )}
        </Link>

        {/* Mobile close button */}
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Sections — scrollable with hidden scrollbars */}
      <nav
        aria-label="DEV-16 evaluation navigation"
        className="flex-1 space-y-4 overflow-y-auto px-2.5 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="space-y-1">
          {!isCompact && (
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Evaluation
            </p>
          )}
          {visibleEvalNav.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={
                  isCompact
                    ? item.badge
                      ? `${item.label} (${item.badge})`
                      : item.label
                    : undefined
                }
                onClick={() => setMobileOpen(false)}
                className={`relative flex items-center rounded-lg text-sm font-medium transition-colors ${
                  isCompact
                    ? "justify-center px-2 py-2.5"
                    : "justify-between px-3 py-2"
                } ${
                  active
                    ? "bg-[#2563EB]/20 text-white ring-1 ring-[#2563EB]/40"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    aria-hidden
                    className={`h-4 w-4 shrink-0 ${active ? "text-[#14B8A6]" : "text-slate-400"}`}
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </span>
                {item.badge && !isCompact && (
                  <span className="rounded-md bg-[#8B5CF6]/25 px-1.5 py-0.5 text-[11px] font-semibold text-[#D8B4FE]">
                    {item.badge}
                  </span>
                )}
                {item.badge && isCompact && (
                  <span
                    aria-hidden
                    className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#8B5CF6]"
                  />
                )}
              </Link>
            );
          })}
        </div>

        {visibleReportsNav.length > 0 && (
          <div className="space-y-1 border-t border-white/10 pt-3">
            {!isCompact && (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Reports &amp; Audit
              </p>
            )}
            {visibleReportsNav.map((item) => {
              const active = item.match(pathname);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={isCompact ? item.label : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center rounded-lg text-sm font-medium transition-colors ${
                    isCompact
                      ? "justify-center px-2 py-2.5"
                      : "gap-2.5 px-3 py-2"
                  } ${
                    active
                      ? "bg-[#2563EB]/20 text-white ring-1 ring-[#2563EB]/40"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon
                    aria-hidden
                    className={`h-4 w-4 shrink-0 ${active ? "text-[#14B8A6]" : "text-slate-400"}`}
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        )}

        {/* AI Engine Status Card (hidden when collapsed) */}
        {!isCompact && (
          <div className="mx-1 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs">
            <p className="font-semibold text-[#D8B4FE]">
              AI Ranking Engine v2.4
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[#14B8A6]">
              <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
              Online · Advisory Only
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Tenant: {user.tenantId}
            </p>
          </div>
        )}
      </nav>

      {/* Desktop Collapse / Expand Toggle Row — native to sidebar, zero overlap */}
      <div className="hidden shrink-0 border-t border-white/10 px-2.5 py-2 lg:block">
        <button
          type="button"
          aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!isCompact}
          title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggleCollapsed}
          className={`flex w-full items-center rounded-lg text-xs font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
            isCompact ? "justify-center px-2 py-2" : "gap-2.5 px-3 py-2"
          }`}
        >
          {isCompact ? (
            <PanelLeftOpen aria-hidden className="h-4 w-4 shrink-0" />
          ) : (
            <>
              <PanelLeftClose aria-hidden className="h-4 w-4 shrink-0" />
              <span>Collapse sidebar</span>
            </>
          )}
        </button>
      </div>

      {/* Authenticated Profile Footer + Logout */}
      <div
        className={`flex shrink-0 items-center border-t border-white/10 py-3 ${
          isCompact ? "flex-col gap-2 px-2" : "justify-between gap-2 px-4"
        }`}
      >
        <Link
          href={homeHref}
          className="flex min-w-0 items-center gap-2.5 rounded-md hover:opacity-90 focus:outline-none"
          title={`${user.name}${user.email ? ` (${user.email})` : ""} · ${formatRoleDisplayLabel(user.role)}`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] text-xs font-bold text-white">
            {getNameInitials(user.name)}
          </span>
          {!isCompact && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {formatRoleDisplayLabel(user.role)}
              </p>
            </div>
          )}
        </Link>
        <button
          type="button"
          disabled={isLoggingOut}
          onClick={logout}
          aria-label="Log out"
          title="Log out"
          className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-rose-300 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Expandable / Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 ease-out lg:block ${
          collapsed ? "w-[72px]" : "w-[240px]"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebar(collapsed)}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/60 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside className="h-full w-[250px] shadow-xl">
            {renderSidebar(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky White Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-4 px-5 py-2.5 lg:px-7">
            <div className="flex items-center gap-3">
              {/* Mobile drawer trigger */}
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileOpen(true)}
                className="rounded-md border border-[#E2E8F0] p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div>
                <h1 className="text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs text-[#64748B]">{subtitle}</p>
                )}
              </div>
            </div>

            {headerRight && (
              <div className="flex flex-wrap items-center gap-2.5">
                {headerRight}
              </div>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-5 p-5 lg:p-7">
          <DevRoleSwitcher />
          {routeRestriction ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                403 Restricted View · {formatRoleDisplayLabel(user.role)}
              </p>
              <h2 className="mt-1 text-lg font-bold text-[#0F172A]">
                Access limited for your role
              </h2>
              <p className="mt-2 text-sm text-[#64748B]">{routeRestriction}</p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={fallbackRoute.href}
                  className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  {fallbackRoute.label}
                </Link>
                {homeHref !== pathname && (
                  <Link
                    href={homeHref}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Role Home
                  </Link>
                )}
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
