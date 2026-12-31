"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CandidateLayout } from "@/app/candidate/CandidateLayout";
import {
  BriefcaseBusiness,
  Sparkles,
  FileText,
  Upload,
  ShieldCheck,
  Pencil,
  Check,
  Circle,
  ArrowRight,
} from "lucide-react";

import { Card } from "@/components/ui";
import type { AuthUser } from "@/features/auth/types";
import {
  getStoredUser,
} from "@/features/auth/utils/session";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700";

const outlineButton =
  "inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50";

export default function CandidateDashboardPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (!active) return;

      setUser(getStoredUser());
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const fullName = user?.name || "Candidate";
  const firstName = fullName.trim().split(/\s+/)[0];

  const contactComplete = Boolean(
    user?.name && user?.email && user?.phone
  );

  const profileSections = [
    {
      label: "Personal & contact details",
      href: "/candidate/profile",
      completed: contactComplete,
    },
    {
      label: "Professional summary",
      href: "/candidate/profile",
      completed: false,
    },
    {
      label: "Work experience",
      href: "/candidate/profile/experience",
      completed: false,
    },
    {
      label: "Education",
      href: "/candidate/profile/education",
      completed: false,
    },
    {
      label: "Certifications & licenses",
      href: "/candidate/profile/certifications",
      completed: false,
    },
    {
      label: "Languages",
      href: "/candidate/profile",
      completed: false,
    },
    {
      label: "Projects & portfolio",
      href: "/candidate/profile/projects",
      completed: false,
    },
  ];

  return (
    <CandidateLayout user={user} loading={loading}>
      {loading ? (
            <Card className="p-5">
              <p role="status">Loading dashboard...</p>
            </Card>
          ) : !user || user.role !== "JOB_SEEKER" ? (
            <Card className="space-y-3 p-5">
              <h2 className="text-lg font-semibold">
                Sign in as a candidate
              </h2>
              <p className="text-sm text-slate-500">
                Please sign in to access your candidate dashboard.
              </p>
              <Link href="/login" className={primaryButton}>
                Sign in
              </Link>
            </Card>
          ) : (
            <>

              {/* Welcome section */}

              <div className="mb-5 flex flex-wrap items-end justify-between gap-4">

                <div>
                  <p className="mb-1 text-xs text-slate-500">
                    Candidate portal
                  </p>

                  <h1 className="text-2xl font-bold tracking-tight text-[#101d36]">
                    Welcome back, {firstName}
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    Keep your profile complete and up to date.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/candidate/profile"
                    className={outlineButton}
                  >
                    <Pencil size={14} />
                    Edit profile
                  </Link>

                  <Link
                    href="/candidate/cv-management/upload"
                    className={primaryButton}
                  >
                    <Upload size={14} />
                    Upload new CV
                  </Link>
                </div>

              </div>

              {/* Overview cards */}

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

                <Card className="p-4 transition-all duration-200 hover:shadow-md hover:border-blue-200 motion-safe:hover:-translate-y-0.5">

                  <h2 className="text-xs font-semibold text-slate-500">
                    Profile completeness
                  </h2>

                  <p className="mt-3 text-lg font-bold text-[#101d36]">
                    {contactComplete
                    ? "Contact details added"
                    : "Incomplete"}
                  </p>

                 <p className="mt-2 text-xs text-slate-500">
                    Full profile scoring is pending integration.
                 </p>

                 <Link
                    href="/candidate/profile"
                    className="mt-3 inline-block text-xs font-semibold text-blue-600 hover:underline"
                 >
                   Complete profile
                 </Link>

                </Card>

                <Card className="p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-300 motion-safe:hover:-translate-y-1">
                  
                
                  <h2 className="text-xs font-semibold text-slate-500">
                    Profile status
                  </h2>

                  <span className="mt-3 inline-block rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
                    Profile in progress
                  </span>

                  <p className="mt-3 text-xs text-slate-500">
                    Signed in via{" "}
                    {user.authProvider === "GOOGLE"
                      ? "Google"
                      : "Email & Password"}
                  </p>
                </Card>

                <Card className="p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-300 motion-safe:hover:-translate-y-1">
                  <h2 className="text-xs font-semibold text-slate-500">
                    Primary CV
                  </h2>

                  <div className="mt-3 flex items-center gap-2">
                    <FileText size={20} className="text-red-500" />
                    <p className="text-sm font-semibold">
                      Manage your CV
                    </p>
                  </div>

                  <Link
                    href="/candidate/cv-management"
                    className="mt-3 inline-block text-xs font-semibold text-blue-600"
                  >
                    View my CVs
                  </Link>
                </Card>

                <Card className="p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-300 motion-safe:hover:-translate-y-1">
                  <h2 className="text-xs font-semibold text-slate-500">
                    Data consent
                  </h2>

                  <p className="mt-3 text-sm font-semibold">
                    Privacy preferences
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Manage your data and visibility.
                  </p>

                  <Link
                    href="/candidate/settings/privacy"
                    className="mt-3 inline-block text-xs font-semibold text-blue-600"
                  >
                    Manage consent
                  </Link>
                </Card>

              </div>

              {/* CV verification */}

              <Card className="mt-4 flex flex-wrap items-center justify-between gap-4 p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-300 motion-safe:hover:-translate-y-1">

                <div className="flex items-center gap-3">

                  <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
                    <Sparkles size={20} />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold">
                      CV review & verification
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Review and verify your CV information.
                    </p>
                  </div>

                </div>

                <Link
                  href="/candidate/cv-management/verification"
                  className={primaryButton}
                >
                  Review & verify
                  <ArrowRight size={14} />
                </Link>

              </Card>

              {/* Main dashboard content */}

              <div className="mt-4 grid gap-4 xl:grid-cols-3">

                <Card className="p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-300 motion-safe:hover:-translate-y-1">
                  <h2 className="mb-4 text-sm font-bold">
                    Complete your profile
                  </h2>

                  <ul className="space-y-4">

                    {profileSections.map((section) => (
                      <li
                        key={section.label}
                        className="flex items-center gap-2 text-xs"
                      >
                        {section.completed ? (
                          <Check size={15} className="text-emerald-600" />
                        ) : (
                          <Circle size={15} className="text-slate-400" />
                        )}

                        <span className="flex-1">
                          {section.label}
                        </span>

                        <Link
                          href={section.href}
                          className="font-semibold text-blue-600 hover:underline"
                        >
                          {section.completed ? "Edit" : "View"}
                        </Link>
                      </li>
                    ))}

                  </ul>

                  <p className="mt-4 text-xs text-slate-500">
                    Completion indicators will be connected to saved profile records.
                  </p>
                </Card>

                <Card className="p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-300 motion-safe:hover:-translate-y-1">

                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-bold">
                      Skills snapshot
                    </h2>

                    <Link
                      href="/candidate/profile/skills"
                      className="text-xs font-semibold text-blue-600"
                    >
                      Manage
                    </Link>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4 text-center">
                    <Sparkles
                      size={24}
                      className="mx-auto text-blue-600"
                    />

                    <p className="mt-2 text-sm font-medium">
                      Manage your skills
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Add your skills and professional certifications.
                    </p>

                    <Link
                      href="/candidate/profile/skills"
                      className="mt-3 inline-block text-xs font-semibold text-blue-600"
                    >
                      View skills
                    </Link>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">

                    <Link
                      href="/candidate/profile/certifications"
                      className={outlineButton}
                    >
                      Certifications
                    </Link>

                    <Link
                      href="/candidate/profile/projects"
                      className={outlineButton}
                    >
                      Projects
                    </Link>

                  </div>

                </Card>

                <Card className="p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-300 motion-safe:hover:-translate-y-1">
                  <h2 className="mb-4 text-sm font-bold">
                    Recent applications
                  </h2>

                  <div className="rounded-lg bg-slate-50 p-4 text-center">

                    <BriefcaseBusiness
                      size={24}
                      className="mx-auto text-slate-400"
                    />

                    <p className="mt-2 text-sm font-medium">
                      Your applications
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      View and track your job applications.
                    </p>

                    <Link
                      href="/candidate/applications"
                      className="mt-3 inline-block text-xs font-semibold text-blue-600"
                    >
                      View applications
                    </Link>

                  </div>
                </Card>

              </div>

              {/* Account information */}

              <Card className="mt-4 p-4">

                <h2 className="mb-3 text-sm font-bold">
                  Account information
                </h2>

                <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">

                  <div>
                    <p className="text-xs text-slate-500">Full name</p>
                    <p className="mt-1 font-medium">{user.name}</p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="mt-1 break-words font-medium">
                      {user.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Phone number</p>
                    <p className="mt-1 font-medium">
                      {user.phone || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Account status</p>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                      <ShieldCheck size={14} />
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                </div>

              </Card>

            </>
          )}
    </CandidateLayout>
  );
}
