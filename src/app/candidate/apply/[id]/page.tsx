import { Suspense } from "react";
import { ApplicationPage } from "@/features/jobs/components/ApplicationPage";
import { Skeleton } from "@/components/ui";

export const metadata = { title: "Apply for a job | RecruitIQ" };

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <ApplicationPage />
    </Suspense>
  );
}
