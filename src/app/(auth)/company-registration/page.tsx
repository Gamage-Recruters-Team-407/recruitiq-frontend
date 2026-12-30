import type { Metadata } from "next";
import { CompanyRegistrationView } from "@/features/companies/components/CompanyRegistrationView";

export const metadata: Metadata = {
  title: "Register Your Company | RecruitIQ",
  description:
    "Create your corporate workspace on RecruitIQ for AI-powered recruitment and structured hiring.",
};

export default function CompanyRegistrationPage() {
  return <CompanyRegistrationView />;
}
