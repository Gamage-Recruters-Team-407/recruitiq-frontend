import Link from "next/link";
import { EmptyState } from "@/components/ui";

export default function EvaluationNotFound() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <EmptyState
        title="Evaluation not found"
        description="The requested candidate evaluation does not exist or is outside your tenant scope."
        action={
          <Link
            href="/recruiter/rankings"
            className="rq-focus inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-inverse hover:bg-primary-hover"
          >
            Back to Candidate Rankings
          </Link>
        }
      />
    </main>
  );
}
