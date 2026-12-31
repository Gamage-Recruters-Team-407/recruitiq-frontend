import type { Metadata } from "next";
import { UploadCvClient } from "@/features/cv-management/components/UploadCvClient";

export const metadata: Metadata = {
  title: "Upload CV | RecruitIQ",
};

export default function UploadCvPage() {
  return <UploadCvClient />;
}