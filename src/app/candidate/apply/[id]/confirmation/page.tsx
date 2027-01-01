import { Suspense } from "react";
import { ApplicationPage } from "@/features/jobs/components/ApplicationPage";
import { Skeleton } from "@/components/ui";

export const metadata = { title: "Application confirmation | RecruitIQ" };

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <ApplicationPage confirmation />
    </Suspense>
  );
}
