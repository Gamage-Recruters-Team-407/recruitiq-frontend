import type { Metadata } from "next";
import { SuperAdminCompaniesView } from "@/features/administration/components/SuperAdminCompaniesView";

export const metadata: Metadata = {
  title: "Companies Administration | RecruitIQ",
  description:
    "Super Admin directory to inspect, verify, approve, suspend, or deactivate corporate tenants on RecruitIQ.",
};

export default function SuperAdminCompaniesPage() {
  return <SuperAdminCompaniesView />;
}
