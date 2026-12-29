"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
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
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Settings,
  Trophy,
  X,
} from "lucide-react";
import { useMockSession, useRoleCapabilities } from "../../hooks/mock-session";
import { getNameInitials } from "../../utils";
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

/**
 * Shared dark-navy RecruitIQ workspace shell matching Figma frames 175:2, 430:466, 486:85, 367:216, 399:196, 260:268.
 * Features a smooth collapsible/expandable desktop sidebar with hidden scrollbars and mobile drawer support.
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
  const { user } = useMockSession();
  const capabilities = useRoleCapabilities();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleEvalNav = EVALUATION_NAV.filter((item) => {
    if (item.href.endsWith("/override") && !capabilities.can_override) {
      return false;
    }
    return true;
  });

  const visibleReportsNav = REPORTS_NAV.filter((item) => {
    if (item.href.endsWith("/history") && !capabilities.can_view_history) {
      return false;
    }
    if (item.href.endsWith("/decision-profile") && capabilities.is_audit_view) {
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

  const renderSidebar = (isCompact: boolean) => (
    <div className="flex h-full flex-col overflow-hidden bg-[#101D36] text-slate-300">
      {/* Brand Header + Collapse/Expand Toggle */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/10 ${
          isCompact ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <Link
          href="/recruiter/dashboard"
          title="RecruitIQ Dashboard"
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

        <div className="space-y-1 border-t border-white/10 pt-3">
          {!isCompact && (
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Reports & Audit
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
                  isCompact ? "justify-center px-2 py-2.5" : "gap-2.5 px-3 py-2"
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
              Gamage Recruiters (Tenant)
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

      {/* Profile Footer */}
      <div
        className={`flex shrink-0 items-center border-t border-white/10 py-3 ${
          isCompact ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <div
          className="flex min-w-0 items-center gap-2.5"
          title={
            isCompact
              ? `${user.name} (${user.role.replace("_", " ")})`
              : undefined
          }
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
                {user.role.replace("_", " ")}
              </p>
            </div>
          )}
        </div>
        {!isCompact && (
          <Link
            href="/recruiter/dashboard"
            aria-label="Workspace settings"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <Settings className="h-4 w-4" />
          </Link>
        )}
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
          {children}
        </main>
      </div>
    </div>
  );
}
