"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Inter } from "next/font/google";
import {
  Award,
  BarChart3,
  Briefcase,
  Check,
  CheckSquare,
  ClipboardList,
  EyeOff,
  FileText,
  GitBranch,
  GraduationCap,
  History,
  Home,
  Kanban,
  LayoutGrid,
  MoreVertical,
  PlusCircle,
  Repeat,
  Scale,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { PublicNavbar } from "@/components/navigation/PublicNavbar";
import type {
  DashboardNavSection,
  DashboardUserCard,
  NavIconName,
  SidebarStatusCard,
} from "@/config/dashboardNav";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export interface DashboardNavItem {
  href: string;
  label: string;
  icon?: NavIconName;
  badge?: string | number;
  badgeTone?: "slate" | "amber" | "purple";
}

interface DashboardLayoutProps {
  roleLabel: string;
  navItems?: DashboardNavItem[];
  sections?: DashboardNavSection[];
  portalTitle?: string;
  portalSubtitle?: string;
  envLabel?: string;
  statusCard?: SidebarStatusCard;
  user?: DashboardUserCard;
  topBar?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  headerRight?: ReactNode;
  onSearch?: (query: string) => void;
  className?: string;
}

const ICON_MAP: Record<NavIconName, typeof LayoutGrid> = {
  award: Award,
  barChart: BarChart3,
  briefcase: Briefcase,
  check: Check,
  checkSquare: CheckSquare,
  clipboard: ClipboardList,
  eyeOff: EyeOff,
  fileText: FileText,
  gitBranch: GitBranch,
  graduationCap: GraduationCap,
  history: History,
  home: Home,
  kanban: Kanban,
  layout: LayoutGrid,
  plusCircle: PlusCircle,
  repeat: Repeat,
  scale: Scale,
  settings: Settings,
  shield: ShieldCheck,
  sliders: SlidersHorizontal,
  sparkles: Sparkles,
  star: Star,
  upload: Upload,
  user: User,
  users: Users,
};

function badgeClasses(tone?: "slate" | "amber" | "purple") {
  if (tone === "amber") return "bg-[#F59E0B] text-[#0F172A]";
  if (tone === "purple") return "bg-[#C4B5FD] text-[#1E1B4B]";
  return "bg-[#1E293B] text-[#CBD5E1]";
}

export function DashboardLayout({
  roleLabel,
  navItems,
  sections,
  envLabel,
  user,
  topBar,
  footer,
  children,
  headerRight,
  onSearch,
  className,
}: DashboardLayoutProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const allItems: DashboardNavItem[] =
    sections && sections.length > 0
      ? sections.flatMap((section) => section.items)
      : (navItems ?? []);

  const renderSidebarContent = (onItemClick?: () => void) => (
    <div className="flex h-full flex-col justify-between px-3 py-4">
      <nav
        aria-label={`${roleLabel} navigation`}
        className="space-y-1 overflow-y-auto"
      >
        {allItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon ? ICON_MAP[item.icon] : LayoutGrid;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              className={cn(
                "flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-medium motion-safe:transition-colors duration-fast rq-focus",
                isActive
                  ? "bg-[#2563EB] text-white"
                  : "text-[#CBD5E1] hover:bg-white/10 hover:text-white",
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon
                  className="h-4 w-4 shrink-0 opacity-90"
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={cn(
                    "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                    isActive
                      ? "bg-white/20 text-white"
                      : badgeClasses(item.badgeTone),
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {(envLabel || user) && (
        <div className="mt-3 shrink-0 space-y-2 pt-2">
          {envLabel && (
            <div className="flex items-center gap-2 rounded-lg bg-[#18294A] px-3 py-2 text-xs text-[#CBD5E1]">
              <span className="h-2 w-2 rounded-full bg-[#14B8A6]" />
              <span className="truncate">{envLabel}</span>
            </div>
          )}

          {user && (
            <div className="flex items-center gap-2.5 rounded-lg bg-[#18294A] px-2.5 py-2">
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
                {user.initials}
                {user.statusDot && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#18294A] bg-[#10B981]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {user.name}
                </p>
                <p className="truncate text-[10px] text-[#94A3B8]">
                  {user.subtitle}
                </p>
              </div>
              <MoreVertical
                className="h-4 w-4 shrink-0 text-[#94A3B8]"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div
      className={cn(
        inter.variable,
        "flex h-screen w-full flex-col overflow-hidden bg-[#F8FAFC] text-[#0F172A] font-[family-name:var(--font-inter)]",
      )}
    >
      {/* Locked Full-Width Top Navbar */}
      <div className="shrink-0">
        {topBar ?? (
          <PublicNavbar
            roleLabel={roleLabel}
            user={user}
            onOpenMobileMenu={() => setMobileOpen(true)}
            onSearch={onSearch}
          />
        )}
      </div>

      {/* Middle Row: Sidebar (full height) + Right Column (Main + Footer) */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Locked Desktop Sidebar */}
        <aside
          style={{ backgroundColor: "#101D36" }}
          className="hidden h-full w-64 shrink-0 flex-col overflow-hidden text-white lg:flex"
        >
          {renderSidebarContent()}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#0F172A]/60"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside
              style={{ backgroundColor: "#101D36" }}
              className="relative z-50 flex h-full w-64 flex-col text-white shadow-modal"
            >
              <div className="flex h-16 shrink-0 items-center justify-between px-4">
                <div className="inline-flex items-center rounded-lg bg-white px-3 py-1.5 shadow-sm">
                  <img
                    src="/recruitiq-logo.png"
                    alt="RecruitIQ"
                    className="h-6 w-auto object-contain"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md p-1.5 text-[#94A3B8] hover:bg-white/10 hover:text-white rq-focus"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                {renderSidebarContent(() => setMobileOpen(false))}
              </div>
            </aside>
          </div>
        )}

        {/* Right Column: Scrollable Main + Locked Bottom Footer */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {headerRight && (
            <div className="flex shrink-0 items-center justify-end border-b border-[#E2E8F0] bg-white px-4 py-2.5 sm:px-6">
              <div className="flex items-center gap-2">{headerRight}</div>
            </div>
          )}

          <main
            className={cn(
              "min-h-0 flex-1 overflow-y-auto p-4 sm:p-6",
              className,
            )}
          >
            {children}
          </main>

          {footer && <div className="shrink-0">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
