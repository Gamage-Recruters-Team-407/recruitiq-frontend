import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { DecisionProfileClient } from "@/features/evaluations/components/decision/DecisionProfileClient";

export const metadata: Metadata = {
  title: "Candidate Decision Profile | RecruitIQ",
  description:
    "Consolidated AI screening metrics and human interview panel ratings displayed separately.",
};

async function DecisionProfileRouteContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <MockSessionProvider>
      <DecisionProfileClient applicationId={id} />
    </MockSessionProvider>
  );
}

export default function DecisionProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl space-y-6 p-6">
          <Skeleton className="h-24 w-full" />
          <div className="grid gap-5 md:grid-cols-2">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </main>
      }
    >
      <DecisionProfileRouteContent params={params} />
    </Suspense>
  );
}
