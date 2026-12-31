import { Suspense } from "react";
import { MockSessionProvider } from "@/features/evaluations/hooks/mock-session";
import { CandidateSkillGapReportPage } from "@/features/skill-gap/components/CandidateSkillGapReportPage";

async function CandidateSkillGapContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <MockSessionProvider initialRole="CANDIDATE">
      <CandidateSkillGapReportPage reportId={id} />
    </MockSessionProvider>
  );
}

export default function CandidateSkillGapDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main
          aria-label="Loading report"
          className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8"
          role="status"
        >
          <div className="mx-auto max-w-6xl text-sm text-muted">
            Loading your report…
          </div>
        </main>
      }
    >
      <CandidateSkillGapContent params={params} />
    </Suspense>
  );
}