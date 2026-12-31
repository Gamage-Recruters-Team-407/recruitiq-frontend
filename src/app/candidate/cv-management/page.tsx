import type { Metadata } from "next";
import { Suspense } from "react";
import { MyCvsClient } from "@/features/cv-management/components/list/MyCvsClient";

export const metadata: Metadata = {
  title: "My CVs | RecruitIQ",
};

// Reads ?id= (the selected CV) from the URL, so it needs a Suspense boundary.
export default function MyCvsPage() {
  return (
    <Suspense fallback={null}>
      <MyCvsClient />
    </Suspense>
  );
}