"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, UserRound, GraduationCap, BriefcaseBusiness, Sparkles,
  Upload, FileText, ScanSearch, Clock3, LockKeyhole, Bell, Search,
  Menu, X, Award, FolderKanban,
} from "lucide-react";
import { Card } from "@/components/ui";
import { getStoredUser } from "@/features/auth/utils/session";
import type { AuthUser } from "@/features/auth/types";
import CandidateProfileMenu from "./CandidateProfileMenu";

const navigation = [
  {
    title: "MY PROFILE",
    links: [
      { label: "Dashboard", href: "/candidate/dashboard", icon: LayoutDashboard },
      { label: "Personal profile", href: "/candidate/profile", icon: UserRound },
      { label: "Education", href: "/candidate/profile/education", icon: GraduationCap },
      { label: "Work experience", href: "/candidate/profile/experience", icon: BriefcaseBusiness },
      { label: "Skills & certifications", href: "/candidate/profile/skills", icon: Sparkles },
      { label: "Certifications", href: "/candidate/profile/certifications", icon: Award },
      { label: "Projects & portfolio", href: "/candidate/profile/projects", icon: FolderKanban },
    ],
  },
  {
    title: "CV MANAGEMENT",
    links: [
      { label: "Upload CV", href: "/candidate/cv-management/upload", icon: Upload },
      { label: "My CVs", href: "/candidate/cv-management", icon: FileText },
      { label: "AI extraction review", href: "/candidate/cv-management/verification", icon: ScanSearch },
      { label: "Version history", href: "/candidate/cv-management/history", icon: Clock3 },
    ],
  },
  {
    title: "SETTINGS",
    links: [
      { label: "Privacy & consent", href: "/candidate/settings/privacy", icon: LockKeyhole },
    ],
  },
];

type Props = {
  children: ReactNode;
  user?: AuthUser | null;
  loading?: boolean;
};

export function CandidateLayout({ children, user, loading }: Props) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<AuthUser | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  useEffect(() => {
    if (user !== undefined) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        setSessionUser(getStoredUser());
      } catch {
        setSessionUser(null);
      } finally {
        setSessionLoading(false);
      }
    });
    return () => { active = false; };
  }, [user]);

  const account = user === undefined ? sessionUser : user;
  const busy = user === undefined ? sessionLoading : Boolean(loading);

  function renderNavigation() {
    return (
      <nav className="space-y-6 px-3 py-4" aria-label="Candidate navigation">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-2 text-[10px] font-semibold tracking-wider text-slate-400">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.links.map(({ label, href, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileNavOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-md px-3 py-2.5 text-xs cursor-pointer transition-all duration-200 motion-safe:active:scale-[0.98] ${
                      active
                        ? "bg-blue-600 font-semibold text-white shadow-sm hover:bg-blue-500"
                        : "text-slate-300 hover:bg-white/10 hover:text-white motion-safe:hover:translate-x-1"
                }`}

                  >
                    <Icon size={16} aria-hidden="true" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="hidden w-[210px] shrink-0 flex-col bg-[#101d36] lg:flex">
        <Link href="/candidate/dashboard" className="flex h-16 items-center px-5 text-xl font-bold text-white">
          <span className="mr-2 grid size-7 place-items-center rounded-full border-2 border-blue-500 text-sm">Q</span>
          Recruit<span className="text-cyan-400">IQ</span>
        </Link>
        {renderNavigation()}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
              className="rounded-md p-2 hover:bg-slate-100 lg:hidden"
            >
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link href="/jobs" className="hidden items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500 sm:flex">
              <Search size={15} /> Search jobs, companies or skills
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/notifications" aria-label="Notifications" className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-50">
              <Bell size={16} />
            </Link>
            <CandidateProfileMenu />
          </div>
        </header>

        {mobileNavOpen && <div className="bg-[#101d36] lg:hidden">{renderNavigation()}</div>}

        <main className="mx-auto w-full max-w-[1350px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {busy ? (
            <Card className="p-5"><p role="status">Loading candidate portal...</p></Card>
          ) : !account || account.role !== "JOB_SEEKER" || !account.isActive ? (
            <Card className="space-y-3 p-5">
              <h2 className="text-lg font-semibold">Sign in as an active candidate</h2>
              <Link href="/login" className="inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Sign in</Link>
            </Card>
          ) : children}
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4 text-xs text-slate-500">
          <span>
            <strong className="text-[#101d36]">Recruit<span className="text-cyan-600">IQ</span></strong>
            {" "}© 2026 Gamage Recruiters (Pvt) Ltd.
          </span>
          <nav className="flex flex-wrap gap-4" aria-label="Footer navigation">
            <Link href="/privacy-policy">Privacy policy</Link>
            <Link href="/terms">Terms of use</Link>
            <Link href="/contact">Help centre</Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
