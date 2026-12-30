import { Skeleton } from "@/components/ui";

export default function EvaluationHistoryLoading() {
  return (
    <main
      role="status"
      aria-label="Loading evaluation history"
      className="mx-auto max-w-5xl space-y-6 p-6"
    >
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </main>
  );
}
