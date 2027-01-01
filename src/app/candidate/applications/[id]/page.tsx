import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { ApplicationReceiptDetail } from "@/features/jobs/components/ApplicationReceiptDetail";

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-4xl space-y-4 px-4 py-6 md:px-8">
          <p role="status" className="sr-only">
            Loading application details...
          </p>

          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </main>
      }
    >
      <ApplicationReceiptDetail />
    </Suspense>
  );
}