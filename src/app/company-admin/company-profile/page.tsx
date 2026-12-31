import { Suspense } from "react";
import type { Metadata } from "next";
import { Spinner } from "@/components/ui";
import { CompanyProfileWorkspace } from "@/features/companies/components/CompanyProfileWorkspace";

export const metadata: Metadata = {
  title: "Company Profile & Branding | RecruitIQ",
  description:
    "Manage company onboarding, profile details, employer branding assets, and verification status on RecruitIQ.",
};

export default function CompanyProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Spinner label="Loading company profile" />
        </div>
      }
    >
      <CompanyProfileWorkspace />
    </Suspense>
  );
}
