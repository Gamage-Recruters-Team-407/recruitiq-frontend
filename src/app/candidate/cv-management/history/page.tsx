import type { Metadata } from "next";
import { Suspense } from "react";
import { CvHistoryClient } from "@/features/cv-management/components/history/CvHistoryClient";

export const metadata: Metadata = {
  title: "CV version history | RecruitIQ",
};

// Reads ?id= (the CV version) from the URL, so it needs a Suspense boundary.
export default function CvHistoryPage() {
  return (
    <Suspense fallback={null}>
      <CvHistoryClient />
    </Suspense>
  );
}