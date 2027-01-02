"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { PublicNavbar } from "@/components/navigation/PublicNavbar";
import { PublicFooter } from "@/components/layouts/PublicFooter";
import { ROLE_NAV_CONFIG, type UserRole } from "@/config/dashboardNav";

export interface UnifiedDashboardLayoutProps {
  role: UserRole;
  children: ReactNode;
  headerRight?: ReactNode;
  onSearch?: (query: string) => void;
  className?: string;
}

export function UnifiedDashboardLayout({
  role,
  children,
  headerRight,
  onSearch,
  className,
}: UnifiedDashboardLayoutProps) {
  const pathname = usePathname();
  const roleConfig = ROLE_NAV_CONFIG[role] ?? ROLE_NAV_CONFIG["candidate"];
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const flatItems = roleConfig.sections.flatMap((section) => section.items);

  return (
    <>
      <DashboardLayout
        roleLabel={roleConfig.roleLabel}
        sections={roleConfig.sections}
        envLabel={roleConfig.envLabel}
        user={roleConfig.user}
        topBar={
          <PublicNavbar
            roleLabel={roleConfig.roleLabel}
            user={roleConfig.user}
            onOpenMobileMenu={() => setMobileDrawerOpen(true)}
            onSearch={onSearch}
          />
        }
        footer={<PublicFooter />}
        headerRight={headerRight}
        className={className}
      >
        {children}
      </DashboardLayout>

      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/60"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            style={{ backgroundColor: "#101D36" }}
            className="relative z-50 flex h-full w-64 shrink-0 flex-col border-r border-white/10 p-3.5 text-white shadow-modal"
          >
            <div className="mb-4 flex h-12 shrink-0 items-center justify-between border-b border-white/10 px-1">
              <Link href="/" className="inline-flex min-w-0 items-center">
                <img
                  src="/recruitiq-logo-on-video.png"
                  alt="RecruitIQ"
                  className="h-8 w-auto max-w-[180px] object-contain"
                />
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-md p-1.5 text-[#94A3B8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 space-y-2 overflow-y-auto text-xs">
              {flatItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={cn(
                      "flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 font-medium transition-colors",
                      isActive
                        ? "border border-[#38BDF8]/25 bg-[#192D52] text-white"
                        : "text-[#CBD5E1] hover:bg-white/[0.06] hover:text-white",
                    )}
                  >
                    <span className="truncate">{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="rounded-full bg-[#1E293B] px-2 py-0.5 text-[10px] text-[#CBD5E1]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
