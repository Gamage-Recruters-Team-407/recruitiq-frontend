import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { EvaluationHistoryClient } from "@/features/evaluations/components/history/EvaluationHistoryClient";

export const metadata: Metadata = {
  title: "Evaluation History | RecruitIQ",
  description:
    "Immutable append-only history of AI evaluation versions and audited human overrides.",
};

async function EvaluationHistoryRouteContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <MockSessionProvider>
      <main>
        <EvaluationHistoryClient evaluationId={id} />
      </main>
    </MockSessionProvider>
  );
}

function EvaluationHistoryFallback() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </main>
  );
}

export default function EvaluationHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<EvaluationHistoryFallback />}>
      <EvaluationHistoryRouteContent params={params} />
    </Suspense>
  );
}
