"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, LogOut, Menu, Search, User, X } from "lucide-react";
import { cn } from "@/utils/cn";
import type { DashboardUserCard } from "@/config/dashboardNav";

interface NotificationItem {
  id: string;
  title: string;
  time: string;
  href: string;
  unread?: boolean;
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "1",
    title: "New scorecard pending review",
    time: "5m ago",
    href: "/recruiter/scorecards",
    unread: true,
  },
  {
    id: "2",
    title: "Company verification batch (18) updated",
    time: "1h ago",
    href: "/super-admin/company-verification",
    unread: true,
  },
  {
    id: "3",
    title: "AI governance audit log synced",
    time: "Yesterday",
    href: "/super-admin/audit-logs",
  },
];

const ROLE_SEARCH_PLACEHOLDERS: Record<string, string> = {
  "Super Admin": "Search companies, users, audit logs...",
  "Company Admin": "Search departments, team, policies...",
  "Hiring Manager": "Search requisitions, candidates...",
  Recruiter: "Search candidates, jobs, scorecards...",
  Interviewer: "Search interviews, candidates...",
  Evaluator: "Search scorecards, candidates...",
  Candidate: "Search jobs, applications, CVs...",
  "Operations Admin": "Search teams, logs, integrations...",
};

export interface PublicNavbarProps {
  roleLabel?: string;
  user?: DashboardUserCard;
  onOpenMobileMenu?: () => void;
  onSearch?: (query: string) => void;
}

export function PublicNavbar({
  roleLabel,
  user,
  onOpenMobileMenu,
  onSearch,
}: PublicNavbarProps) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    DEFAULT_NOTIFICATIONS,
  );

  const unreadCount = notifications.filter((n) => n.unread).length;
  const searchPlaceholder =
    (roleLabel && ROLE_SEARCH_PLACEHOLDERS[roleLabel]) ||
    "Search candidates, jobs, scorecards...";

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (onSearch) {
      onSearch(trimmed);
      return;
    }
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, unread: false })),
    );
  };

  return (
    <header
      style={{ backgroundColor: "#101D36" }}
      className="sticky top-0 z-40 w-full border-b border-white/10 text-white"
    >
      <div className="flex h-16 w-full items-center">
        {/* Left: Aligned with w-64 sidebar */}
        <div className="flex h-full shrink-0 items-center gap-2.5 px-4 lg:w-64 lg:border-r lg:border-white/10">
          {onOpenMobileMenu && (
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={onOpenMobileMenu}
              className="rounded-lg p-2 text-[#CBD5E1] hover:bg-white/10 hover:text-white lg:hidden rq-focus"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <Link
            href="/"
            className="inline-flex shrink-0 items-center rounded-lg bg-white px-3 py-1.5 shadow-sm"
          >
            <img
              src="/recruitiq-logo.png"
              alt="RecruitIQ"
              className="h-6 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Main Header Bar (starts AFTER sidebar edge) */}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5 px-4 sm:px-6">
          {/* Desktop Search */}
          <form
            onSubmit={handleSubmit}
            role="search"
            className="relative hidden w-64 items-center sm:flex lg:w-80"
          >
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                onSearch?.(e.target.value);
              }}
              placeholder={searchPlaceholder}
              aria-label="Search workspace"
              className="h-9 w-full rounded-lg border border-white/15 bg-[#18294A] pl-9 pr-8 text-xs text-white placeholder-[#94A3B8] outline-none transition-colors focus:border-[#3B82F6] focus:bg-[#1E335C]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  onSearch?.("");
                  searchInputRef.current?.focus();
                }}
                className="absolute right-2 rounded p-0.5 text-[#94A3B8] hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </form>

          {/* Mobile Search Icon */}
          <button
            type="button"
            aria-label="Toggle search"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#18294A] text-[#E2E8F0] hover:bg-white/10 hover:text-white sm:hidden rq-focus"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notifOpen}
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#18294A] text-[#E2E8F0] hover:bg-white/10 hover:text-white rq-focus"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                style={{ backgroundColor: "#101D36" }}
                className="absolute right-0 mt-2 w-80 rounded-xl border border-white/15 p-2 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                  <span className="text-xs font-semibold text-white">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-[11px] font-medium text-[#60A5FA] hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-64 divide-y divide-white/10 overflow-y-auto">
                  {notifications.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setNotifOpen(false)}
                      className={cn(
                        "block px-3 py-2.5 text-left transition-colors hover:bg-white/10",
                        item.unread && "bg-white/[0.04]",
                      )}
                    >
                      <p className="text-xs font-medium text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#94A3B8]">
                        {item.time}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              aria-label="Profile menu"
              aria-expanded={profileOpen}
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-[#18294A] px-2.5 text-xs font-medium text-white hover:bg-white/10 rq-focus"
            >
              <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-[10px] font-bold text-white">
                {user?.initials ?? "U"}
                {user?.statusDot && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-[#18294A] bg-[#10B981]" />
                )}
              </span>
              <span className="hidden max-w-28 truncate sm:inline">
                {user?.name ?? roleLabel ?? "Profile"}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 text-[#94A3B8]"
                aria-hidden="true"
              />
            </button>

            {profileOpen && (
              <div
                style={{ backgroundColor: "#101D36" }}
                className="absolute right-0 mt-2 w-56 rounded-xl border border-white/15 p-1.5 shadow-xl"
              >
                <div className="border-b border-white/10 px-3 py-2">
                  <p className="truncate text-xs font-semibold text-white">
                    {user?.name ?? roleLabel ?? "Account"}
                  </p>
                  <p className="truncate text-[10px] text-[#94A3B8]">
                    {user?.subtitle ?? roleLabel ?? "Workspace User"}
                  </p>
                </div>
                <Link
                  href="/profile"
                  onClick={() => setProfileOpen(false)}
                  className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#E2E8F0] hover:bg-white/10"
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  Profile
                </Link>
                <Link
                  href="/login"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#FCA5A5] hover:bg-white/10"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Switch account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {mobileSearchOpen && (
        <form
          onSubmit={handleSubmit}
          role="search"
          className="relative flex items-center border-t border-white/10 px-4 py-2.5 sm:hidden"
        >
          <Search
            className="pointer-events-none absolute left-7 h-4 w-4 text-[#94A3B8]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              onSearch?.(e.target.value);
            }}
            placeholder={searchPlaceholder}
            aria-label="Search workspace"
            className="h-9 w-full rounded-lg border border-white/15 bg-[#18294A] pl-9 pr-8 text-xs text-white placeholder-[#94A3B8] outline-none focus:border-[#3B82F6]"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                onSearch?.("");
              }}
              className="absolute right-6 rounded p-0.5 text-[#94A3B8] hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </form>
      )}
    </header>
  );
}
