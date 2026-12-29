import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { OverrideReviewClient } from "@/features/evaluations/components/override/OverrideReviewClient";

export const metadata: Metadata = {
  title: "Override & Review | RecruitIQ",
  description:
    "Human-in-the-loop override calibration workspace preserving the immutable AI baseline.",
};

async function OverrideRouteContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <MockSessionProvider>
      <OverrideReviewClient evaluationId={id} />
    </MockSessionProvider>
  );
}

export default function EvaluationOverridePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl space-y-6 p-6">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-96 w-full" />
        </main>
      }
    >
      <OverrideRouteContent params={params} />
    </Suspense>
  );
}
