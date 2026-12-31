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
            className="relative z-50 flex h-full w-64 flex-col border-r border-white/10 p-3 text-white shadow-modal"
          >
            <div className="mb-3 flex h-12 items-center justify-between border-b border-white/10 px-1">
              <div className="inline-flex items-center rounded-lg bg-white px-3 py-1.5 shadow-sm">
                <img
                  src="/recruitiq-logo.png"
                  alt="RecruitIQ"
                  className="h-5 w-auto object-contain"
                />
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-md p-1.5 text-[#94A3B8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="space-y-1 overflow-y-auto text-xs">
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
                      "flex items-center justify-between rounded-lg px-2.5 py-2 font-medium",
                      isActive
                        ? "bg-[#2563EB] text-white"
                        : "text-[#CBD5E1] hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <span className="truncate">{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="rounded-full bg-[#1E293B] px-1.5 py-0.5 text-[10px] text-[#CBD5E1]">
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
