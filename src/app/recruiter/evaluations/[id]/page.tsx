import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { EvaluationDetailClient } from "@/features/evaluations/components/scorecard/EvaluationDetailClient";

export const metadata: Metadata = {
  title: "Candidate Evaluation | RecruitIQ",
  description:
    "Evidence-backed multi-criteria AI candidate evaluation scorecard, skill proficiency depth, and confidence indicators.",
};

async function EvaluationDetailRouteContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <MockSessionProvider>
      <main>
        <EvaluationDetailClient evaluationId={id} />
      </main>
    </MockSessionProvider>
  );
}

function EvaluationDetailFallback() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-28 w-full" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-40 w-full" />
        ))}
      </div>
    </main>
  );
}

export default function EvaluationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<EvaluationDetailFallback />}>
      <EvaluationDetailRouteContent params={params} />
    </Suspense>
  );
}
