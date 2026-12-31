import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyCvClient } from "@/features/cv-management/components/review/VerifyCvClient";

export const metadata: Metadata = {
  title: "Review your CV | RecruitIQ",
};

// The page reads ?id= from the URL, so it needs a Suspense boundary.
export default function CvVerificationPage() {
  return (
    <Suspense fallback={null}>
      <VerifyCvClient />
    </Suspense>
  );
}