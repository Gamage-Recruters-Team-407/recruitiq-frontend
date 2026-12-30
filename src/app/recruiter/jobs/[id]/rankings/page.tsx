import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { LeaderboardClient } from "@/features/evaluations/components/leaderboard/LeaderboardClient";

export const metadata: Metadata = {
  title: "Job Candidate Leaderboard | RecruitIQ",
  description:
    "AI-ranked candidate leaderboard with multi-facet filtering, blind screening, and confidence indicators.",
};

async function LeaderboardRouteContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <MockSessionProvider>
      <main>
        <LeaderboardClient jobId={id} />
      </main>
    </MockSessionProvider>
  );
}

function LeaderboardFallback() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <Skeleton className="h-10 w-80" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-28 w-full" />
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-12 w-full" />
        ))}
      </div>
    </main>
  );
}

export default function JobRankingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LeaderboardFallback />}>
      <LeaderboardRouteContent params={params} />
    </Suspense>
  );
}
