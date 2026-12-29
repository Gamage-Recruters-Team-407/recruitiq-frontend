import { Skeleton } from "@/components/ui";

export default function EvaluationDetailLoading() {
  return (
    <main
      role="status"
      aria-label="Loading candidate evaluation"
      className="mx-auto max-w-7xl space-y-6 p-6"
    >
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
