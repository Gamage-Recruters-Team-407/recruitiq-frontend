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
  statusCard,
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

  const normalizedSections: DashboardNavSection[] =
    sections && sections.length > 0
      ? sections
      : [{ title: "", items: navItems ?? [] }];

  const renderSidebarContent = (onItemClick?: () => void) => (
    <div className="flex min-h-0 flex-1 flex-col justify-between px-3.5 py-4">
      <nav
        aria-label={`${roleLabel} navigation`}
        className="min-h-0 flex-1 space-y-6 overflow-y-auto pr-0.5"
      >
        {normalizedSections.map((section, sectionIdx) => (
          <div key={section.title ?? sectionIdx}>
            {section.title && (
              <div className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#94A3B8]">
                {section.title}
              </div>
            )}

            <ul className="space-y-2.5">
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                const Icon = item.icon ? ICON_MAP[item.icon] : LayoutGrid;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onItemClick}
                      className={cn(
                        "group flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium leading-5 motion-safe:transition-all duration-fast rq-focus",
                        isActive
                          ? "border border-[#38BDF8]/25 bg-[#192D52] text-white shadow-[0_6px_18px_rgba(2,6,23,0.35)]"
                          : "border border-transparent text-[#CBD5E1] hover:border-white/10 hover:bg-white/[0.06] hover:text-white",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            isActive
                              ? "text-[#38BDF8]"
                              : "text-[#94A3B8] group-hover:text-white",
                          )}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            isActive
                              ? "bg-[#38BDF8]/20 text-[#BAE6FD]"
                              : badgeClasses(item.badgeTone),
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {sectionIdx < normalizedSections.length - 1 && (
              <div className="mt-5 border-t border-white/10" />
            )}
          </div>
        ))}

        {statusCard && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-3.5">
            <div className="text-xs font-semibold text-[#38BDF8]">
              {statusCard.title}
            </div>
            {statusCard.subtitle && (
              <div className="mt-1.5 flex items-center gap-2 text-xs font-medium text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="truncate">{statusCard.subtitle}</span>
              </div>
            )}
          </div>
        )}
      </nav>

      {(envLabel || user) && (
        <div className="mt-4 shrink-0 space-y-2.5 border-t border-white/10 pt-3.5">
          {envLabel && (
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#18294A]/90 px-3 py-2 text-xs text-[#CBD5E1]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#14B8A6]" />
              <span className="truncate">{envLabel}</span>
            </div>
          )}

          {user && (
            <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#18294A]/90 px-3 py-2.5">
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1D3668] text-xs font-bold text-white ring-1 ring-[#38BDF8]/30">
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
        "flex h-screen w-full overflow-hidden bg-[#F8FAFC] text-[#0F172A] font-[family-name:var(--font-inter)]",
      )}
    >
      {/* Locked Desktop Sidebar*/}
      <aside
        style={{ backgroundColor: "#101D36" }}
        className="hidden h-full w-[272px] shrink-0 flex-col overflow-hidden border-r border-white/10 text-white lg:flex"
      >
        <div className="flex h-16 shrink-0 items-center border-b border-white/10 px-4">
          <Link href="/" className="inline-flex min-w-0 items-center">
            <img
              src="/recruitiq-logo-on-video.png"
              alt="RecruitIQ"
              className="h-8 w-auto max-w-[220px] object-contain"
            />
          </Link>
        </div>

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
            className="relative z-50 flex h-full w-[272px] shrink-0 flex-col border-r border-white/10 text-white shadow-modal"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
              <Link href="/" className="inline-flex min-w-0 items-center">
                <img
                  src="/recruitiq-logo-on-video.png"
                  alt="RecruitIQ"
                  className="h-8 w-auto max-w-[190px] object-contain"
                />
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1.5 text-[#94A3B8] hover:bg-white/10 hover:text-white rq-focus"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              {renderSidebarContent(() => setMobileOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Right Column: Top Bar  + Scrollable Main + Footer */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="h-16 shrink-0 border-b border-white/10 bg-[#101D36] [&>header]:h-full [&>nav]:h-full [&_*]:!border-l-0 [&_*]:!divide-x-0 [&_.w-px]:!hidden [&_[role='separator']]:!hidden [&_hr]:!hidden [&_a[href='/']]:hidden [&_img[src*='logo']]:hidden">
          {topBar ?? (
            <PublicNavbar
              roleLabel={roleLabel}
              user={user}
              onOpenMobileMenu={() => setMobileOpen(true)}
              onSearch={onSearch}
            />
          )}
        </div>

        {headerRight && (
          <div className="flex shrink-0 items-center justify-end border-b border-[#E2E8F0] bg-white px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2">{headerRight}</div>
          </div>
        )}

        <main
          className={cn("min-h-0 flex-1 overflow-y-auto p-4 sm:p-6", className)}
        >
          {children}
        </main>

        {footer && <div className="shrink-0">{footer}</div>}
      </div>
    </div>
  );
}
