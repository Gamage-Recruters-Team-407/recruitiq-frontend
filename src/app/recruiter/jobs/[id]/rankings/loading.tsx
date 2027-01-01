import { Skeleton } from "@/components/ui";

export default function JobRankingsLoading() {
  return (
    <main
      role="status"
      aria-label="Loading candidate leaderboard"
      className="mx-auto max-w-7xl space-y-6 p-6"
    >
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
