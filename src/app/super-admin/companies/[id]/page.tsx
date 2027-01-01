import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui";
import { SuperAdminCompanyDetailView } from "@/features/administration/components/SuperAdminCompanyDetailView";

export const metadata: Metadata = {
  title: "Company Verification & Status | RecruitIQ",
  description:
    "Review corporate registration credentials, approve or reject verification, and manage company account status.",
};

async function CompanyDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SuperAdminCompanyDetailView companyId={id} />;
}

export default function SuperAdminCompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4 p-6">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      }
    >
      <CompanyDetailContent params={params} />
    </Suspense>
  );
}
