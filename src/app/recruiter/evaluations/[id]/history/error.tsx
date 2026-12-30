"use client";

import Link from "next/link";
import { Button, ErrorState } from "@/components/ui";

export default function EvaluationHistoryError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <ErrorState
        title="Unable to load evaluation history"
        description={
          error.digest
            ? `Something went wrong while loading this history timeline. (Reference ID: ${error.digest})`
            : "Something went wrong while loading this history timeline. Please try again."
        }
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={reset}>Try again</Button>
            <Link
              href="/recruiter/rankings"
              className="rq-focus inline-flex items-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-secondary"
            >
              Back to Candidate Rankings
            </Link>
          </div>
        }
      />
    </main>
  );
}
